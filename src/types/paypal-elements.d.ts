import type { DetailedHTMLProps, HTMLAttributes } from "react";

// The PayPal Web SDK v6 registers these custom elements at runtime.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "paypal-button": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        type?: "buynow" | "checkout" | "donate" | "pay" | "subscribe";
        disabled?: boolean;
      };
    }
  }
}
