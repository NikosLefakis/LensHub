// Rules for files sent in chat, shared by the server action and the composer.
export const MAX_ATTACHMENTS = 4;
// Vercel functions accept at most 4.5 MB per request, so documents stay small; photos are shrunk in the browser first.
export const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
// Documents only: no HTML, SVG, scripts or executables.
export const DOCUMENT_EXTENSIONS = ["pdf", "txt", "doc", "docx", "xls", "xlsx", "csv", "zip"];

export const extensionOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
export const isDocument = (name: string) => DOCUMENT_EXTENSIONS.includes(extensionOf(name));
export const isImageType = (type: string) => IMAGE_TYPES.includes(type);

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// Keeps a readable name but never a path or odd characters.
export const safeFileName = (name: string) => name.replace(/[\\/\u0000-\u001f"<>:*?|]/g, "_").slice(-120) || "file";
