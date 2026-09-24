export const CREDIT_PACKAGES = {
  SMALL: { credits: 10, amount: 1, label: "Small", note: "A quick top-up" },
  MEDIUM: { credits: 100, amount: 10, label: "Medium", note: "Most popular" },
  LARGE: { credits: 1000, amount: 100, label: "Large", note: "For heavy writers" },
} as const;

export type CreditPackage = keyof typeof CREDIT_PACKAGES;
