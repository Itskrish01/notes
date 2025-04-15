import { prisma } from "@/lib/prisma";
import fetch from "node-fetch";

if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
  throw new Error("PayPal credentials must be defined");
}

export const CREDIT_PRICES = {
  SMALL: {
    credits: 10,
    amount: 1,
    priceId: "SMALL_CREDIT_PACKAGE",
  },
  MEDIUM: {
    credits: 100,
    amount: 10,
    priceId: "MEDIUM_CREDIT_PACKAGE",
  },
  LARGE: {
    credits: 1000,
    amount: 100,
    priceId: "LARGE_CREDIT_PACKAGE",
  },
};

export type CreditPackage = "SMALL" | "MEDIUM" | "LARGE";

const PAYPAL_API =
  process.env.NODE_ENV === "development"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";

// Types for PayPal responses
interface PayPalAuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface PayPalLink {
  href: string;
  rel: string;
  method: string;
}

interface PayPalOrderResponse {
  id: string;
  status: string;
  links: PayPalLink[];
  purchase_units: Array<{
    custom_id: string;
    amount: {
      currency_code: string;
      value: string;
    };
  }>;
}

interface PayPalErrorResponse {
  message: string;
  name: string;
  details?: Array<{ issue: string; description: string }>;
}

async function generateAccessToken() {
  try {
    const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Language": "en_US",
        Authorization: `Basic ${Buffer.from(
          process.env.PAYPAL_CLIENT_ID + ":" + process.env.PAYPAL_CLIENT_SECRET
        ).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      const errorData = (await response.json()) as PayPalErrorResponse;
      console.error("PayPal Auth Error:", errorData);
      throw new Error("Failed to generate PayPal access token");
    }

    const data = (await response.json()) as PayPalAuthResponse;
    return data.access_token;
  } catch (error) {
    console.error("PayPal Auth Error:", error);
    throw new Error("Failed to authenticate with PayPal");
  }
}

export async function createPayPalOrder(
  userId: string,
  packageType: CreditPackage,
  successUrl: string,
  cancelUrl: string
) {
  try {
    const packageDetails = CREDIT_PRICES[packageType];
    const accessToken = await generateAccessToken();

    const payload = {
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: packageDetails.amount.toString(),
          },
          description: `${packageDetails.credits} AI Credits`,
          custom_id: JSON.stringify({
            userId,
            credits: packageDetails.credits,
            packageType,
          }),
        },
      ],
      application_context: {
        brand_name: "AI Notes App",
        landing_page: "LOGIN",
        user_action: "PAY_NOW",
        return_url: successUrl,
        cancel_url: cancelUrl,
      },
    };

    const response = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        "PayPal-Request-Id": `${Date.now()}-${Math.random()
          .toString(36)
          .substring(7)}`,
        Prefer: "return=representation",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = (await response.json()) as PayPalErrorResponse;
      console.error("PayPal Order Creation Error:", errorData);
      throw new Error(errorData.message || "Failed to create PayPal order");
    }

    const data = (await response.json()) as PayPalOrderResponse;

    const approvalUrl = data.links?.find(
      (link: { rel: string; href: string }) =>
        link.rel === "approve" || link.rel === "payer-action"
    )?.href;

    if (!approvalUrl) {
      throw new Error("No approval URL found in PayPal response");
    }

    return {
      id: data.id,
      links: data.links,
    };
  } catch (error) {
    console.error("Error creating PayPal order:", error);
    throw error;
  }
}

async function checkOrderStatus(orderId: string, accessToken: string) {
  const response = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorData = (await response.json()) as PayPalErrorResponse;
    console.error("Order status check failed:", errorData);
    throw new Error("Failed to check order status");
  }

  const data = (await response.json()) as PayPalOrderResponse;
  console.log("Order status:", data.status);
  return data;
}

export async function capturePayPalOrder(orderId: string) {
  try {
    console.log("Starting PayPal payment capture for order:", orderId);
    const accessToken = await generateAccessToken();

    const orderData = await checkOrderStatus(orderId, accessToken);

    if (orderData.status === "COMPLETED") {
      console.log("Order already captured:", orderData);
      const customData = JSON.parse(orderData.purchase_units[0].custom_id);

      return {
        success: true,
        userId: customData.userId,
        credits: customData.credits,
        paymentId: orderData.id,
      };
    }

    if (orderData.status !== "APPROVED") {
      throw new Error(
        `Order is in ${orderData.status} status and cannot be captured`
      );
    }

    const response = await fetch(
      `${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          "PayPal-Request-Id": `capture-${Date.now()}-${Math.random()
            .toString(36)
            .substring(7)}`,
          Prefer: "return=representation",
        },
      }
    );

    const responseText = await response.text();
    let data;
    try {
      data = JSON.parse(responseText) as PayPalOrderResponse;
    } catch (e) {
      console.error("Failed to parse response:", responseText);
      throw new Error("Invalid response from PayPal");
    }

    if (!response.ok) {
      console.error("PayPal Capture Error:", {
        status: response.status,
        statusText: response.statusText,
        error: data,
      });

      throw new Error(
        (data as any).message || "Failed to capture PayPal payment"
      );
    }

    const customData = JSON.parse(data.purchase_units[0].custom_id);

    return {
      success: true,
      userId: customData.userId,
      credits: customData.credits,
      paymentId: data.id,
    };
  } catch (error) {
    console.error("PayPal Capture Error:", error);
    return { success: false };
  }
}

export async function verifyPayment(orderId: string) {
  try {
    console.log("Verifying PayPal order:", orderId);
    const accessToken = await generateAccessToken();
    const orderData = await checkOrderStatus(orderId, accessToken);

    if (orderData.status === "COMPLETED") {
      const customData = JSON.parse(orderData.purchase_units[0].custom_id);

      return {
        success: true,
        userId: customData.userId,
        credits: customData.credits,
        paymentId: orderData.id,
      };
    }

    return { success: false };
  } catch (error) {
    console.error("Error verifying PayPal payment:", error);
    return { success: false };
  }
}
