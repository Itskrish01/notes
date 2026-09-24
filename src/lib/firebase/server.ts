import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { firebaseConfig, STARTER_CREDITS } from "./config";

const PROJECT_ID = firebaseConfig.projectId;
const FIRESTORE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

const JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export interface VerifiedUser {
  uid: string;
  email?: string;
  name?: string;
  token: string;
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

/**
 * Verifies a Firebase ID token from the Authorization header using Google's
 * public keys. No service account is needed for this.
 */
export async function requireUser(req: Request): Promise<VerifiedUser> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new HttpError(401, "Not signed in");

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${PROJECT_ID}`,
      audience: PROJECT_ID,
    });
    const firebase = payload.firebase as { sign_in_provider?: string } | undefined;
    if (!payload.sub || firebase?.sign_in_provider === "anonymous") {
      throw new Error("anonymous");
    }
    return {
      uid: payload.sub,
      email: payload.email as string | undefined,
      name: payload.name as string | undefined,
      token,
    };
  } catch {
    throw new HttpError(401, "Your session has expired. Please sign in again.");
  }
}

/* ------------------------------------------------------------------ */
/*  Firestore REST helpers                                             */
/*  Requests run *as the user* (their ID token), so the security rules */
/*  apply exactly as they do in the browser.                           */
/* ------------------------------------------------------------------ */

type RestValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: RestValue[] } }
  | { mapValue: { fields?: Record<string, RestValue> } };

export function fromRest(value: RestValue | undefined): unknown {
  if (!value) return undefined;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(fromRest);
  if ("mapValue" in value) return fromRestFields(value.mapValue.fields ?? {});
  return undefined;
}

export function fromRestFields(fields: Record<string, RestValue>) {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(fields)) out[key] = fromRest(val);
  return out;
}

async function restFetch(path: string, token: string | null, init: RequestInit = {}) {
  const url = `${FIRESTORE}/${path}${path.includes("?") ? "&" : "?"}key=${firebaseConfig.apiKey}`;
  return fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
}

/** Reads a document. Pass `token: null` for public (unauthenticated) reads. */
export async function getDocument(path: string, token: string | null) {
  const res = await restFetch(path, token);
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(`Firestore read failed (${res.status})`);
  const json = (await res.json()) as {
    fields?: Record<string, RestValue>;
    updateTime: string;
    createTime: string;
  };
  return {
    data: fromRestFields(json.fields ?? {}),
    updateTime: json.updateTime,
    createTime: json.createTime,
  };
}

/** Returns the user's current AI credit balance, creating the starter pack if needed. */
export async function getCredits(user: VerifiedUser): Promise<number> {
  const doc = await getDocument(`credits/${user.uid}`, user.token);
  if (doc) return Number(doc.data.amount ?? 0);

  const res = await restFetch(`credits?documentId=${user.uid}`, user.token, {
    method: "POST",
    body: JSON.stringify({
      fields: {
        amount: { integerValue: String(STARTER_CREDITS) },
        updatedAt: { timestampValue: new Date().toISOString() },
      },
    }),
  });
  // 409 = created concurrently by the client; either way we're good.
  if (!res.ok && res.status !== 409) {
    throw new Error(`Could not initialise credits (${res.status})`);
  }
  return STARTER_CREDITS;
}

/**
 * Spends one credit. The security rules only allow a user to lower their
 * balance by exactly one, so this is safe to run with the user's own token.
 * Uses an optimistic-concurrency precondition and retries on contention.
 */
export async function spendCredit(user: VerifiedUser): Promise<number> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const doc = await getDocument(`credits/${user.uid}`, user.token);
    const current = Number(doc?.data.amount ?? 0);
    if (!doc || current <= 0) return 0;

    const params = new URLSearchParams();
    params.append("updateMask.fieldPaths", "amount");
    params.append("updateMask.fieldPaths", "updatedAt");
    params.append("currentDocument.updateTime", doc.updateTime);

    const res = await restFetch(`credits/${user.uid}?${params}`, user.token, {
      method: "PATCH",
      body: JSON.stringify({
        fields: {
          amount: { integerValue: String(current - 1) },
          updatedAt: { timestampValue: new Date().toISOString() },
        },
      }),
    });
    if (res.ok) return current - 1;
    if (res.status !== 400 && res.status !== 409 && res.status !== 412) {
      throw new Error(`Could not update credits (${res.status})`);
    }
  }
  throw new Error("Could not update credits — please retry.");
}

/** Counts documents in a subcollection matching field == value (public read). */
export async function countWhere(
  parentPath: string,
  collectionId: string,
  field: string,
  value: string,
  token: string | null = null
): Promise<number> {
  const res = await restFetch(`${parentPath}:runAggregationQuery`, token, {
    method: "POST",
    body: JSON.stringify({
      structuredAggregationQuery: {
        structuredQuery: {
          from: [{ collectionId }],
          where: {
            fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: { stringValue: value } },
          },
        },
        aggregations: [{ alias: "n", count: {} }],
      },
    }),
  });
  if (!res.ok) return 0;
  const rows = (await res.json()) as { result?: { aggregateFields?: { n?: { integerValue?: string } } } }[];
  return Number(rows[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
}
