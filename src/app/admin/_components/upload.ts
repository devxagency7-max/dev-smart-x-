"use client";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"];
export const DOC_TYPES = ["application/pdf"];

export function validateFile(file: File, accept: string[]): string | null {
  if (!accept.includes(file.type)) {
    return `Unsupported file type (${file.type || "unknown"}). Allowed: ${accept
      .map((t) => t.split("/")[1])
      .join(", ")}.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File is ${(file.size / 1024 / 1024).toFixed(1)}MB — the limit is 10MB.`;
  }
  return null;
}

/**
 * Uploads straight from the browser to Cloudinary using a signature minted by
 * /api/admin/upload-signature.
 *
 * Two reasons for the detour through our API: the old unsigned upload preset
 * was readable in the client bundle (so anyone could upload into the account),
 * and going browser -> Cloudinary directly keeps large files away from the
 * 4.5MB serverless request limit.
 */
export async function uploadCmsFile(
  file: File,
  folder: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const sigRes = await fetch("/api/admin/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });

  if (!sigRes.ok) {
    const err = await sigRes.json().catch(() => ({}));
    throw new Error(err.error || "Could not authorize the upload. Try signing in again.");
  }

  const { signature, timestamp, apiKey, cloudName, folder: signedFolder } = await sigRes.json();

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("folder", signedFolder);

  const resourceType = file.type === "application/pdf" ? "raw" : "image";
  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

  // XHR rather than fetch: it reports upload progress, which matters for the
  // multi-megabyte images the team uploads from phones.
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) resolve(data.secure_url);
        else reject(new Error(data?.error?.message || `Upload failed (${xhr.status})`));
      } catch {
        reject(new Error("Cloudinary returned an unreadable response"));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new Error("Upload cancelled"));
    xhr.send(form);
  });
}

/** Best-effort removal of an asset that is no longer referenced anywhere. */
export async function deleteCmsFile(url: string): Promise<void> {
  if (!url.includes("res.cloudinary.com")) return;
  await fetch("/api/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => undefined);
}
