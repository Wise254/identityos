// Shared file upload validation and helpers

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type UploadValidation = { valid: true } | { valid: false; error: string };

export function validateImageFile(file: File): UploadValidation {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Unsupported file type. Please use JPEG, PNG, WebP, or GIF.",
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File is too large. Maximum size is ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024} MB.`,
    };
  }

  // Optional: check extension matches MIME
  const ext = file.name.toLowerCase().split(".").pop() || "";
  const validExtForMime: Record<string, string[]> = {
    "image/jpeg": ["jpg", "jpeg"],
    "image/png": ["png"],
    "image/webp": ["webp"],
    "image/gif": ["gif"],
  };
  if (!validExtForMime[file.type]?.includes(ext)) {
    return { valid: false, error: "File extension does not match file type." };
  }

  return { valid: true };
}

export function generateStoragePath(prefix: string, userId: string, fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() || "png";
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  return `${prefix}/${userId}/${random}.${ext}`;
}