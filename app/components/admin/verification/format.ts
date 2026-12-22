export const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "-";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function formatFileSize(bytes: number | null | undefined) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ACCEPTED_DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/** A readable reason a file can't be uploaded, or null if it's fine. */
export function documentFileError(file: File): string | null {
  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type)) return "Use a PDF, JPG, PNG or WebP file.";
  if (file.size > MAX_DOCUMENT_BYTES) return "That file is over 10 MB. Compress it or scan at a lower resolution.";
  return null;
}
