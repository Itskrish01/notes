"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useWorkspace } from "@/providers/workspace-provider";
import { createNote } from "@/lib/notes-db";
import { RouteLoading } from "@/components/app/route-loading";

function CreateAndRedirect() {
  const { user } = useWorkspace();
  const router = useRouter();
  const params = useSearchParams();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const tag = params.get("tag");
    const id = createNote(user.uid, { tagIds: tag ? [tag] : [] });
    router.replace(`/dashboard/notes/${id}`);
  }, [params, router, user.uid]);

  return <RouteLoading variant="editor" />;
}

export default function NewNotePage() {
  return (
    <Suspense fallback={<RouteLoading variant="editor" />}>
      <CreateAndRedirect />
    </Suspense>
  );
}
