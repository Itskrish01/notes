declare module "next-pwa" {
  import { NextConfig } from "next";

  function withPWA(pwaOptions?: {
    dest?: string;
    register?: boolean;
    skipWaiting?: boolean;
    disable?: boolean;
    scope?: string;
    sw?: string;
    runtimeCaching?: any[];
    [key: string]: any;
  }): (nextConfig: NextConfig) => NextConfig;

  export = withPWA;
}
