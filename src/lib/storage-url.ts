// Kept apart from storage.ts so client components can build URLs without pulling in the S3 SDK.
export const imageUrl = (storageKey: string, variant: "full" | "thumb" = "full") =>
  `/api/images/${storageKey}${variant === "thumb" ? "-thumb" : ""}.webp`;
