import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;

export const isCloudinaryConfigured = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

/**
 * Upload a buffer to Cloudinary
 * @param buffer  - File buffer
 * @param folder  - Cloudinary folder (e.g. "cms/portfolio")
 * @param options - Extra Cloudinary upload options
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  options: Record<string, unknown> = {}
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: "auto", // handles images, videos, and raw files (PDF, etc.)
          ...options,
        },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error("Upload failed"));
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      )
      .end(buffer);
  });
}

/**
 * Delete a file from Cloudinary by its public ID
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

/**
 * Recovers the public ID (and resource type) from a Cloudinary delivery URL, so
 * media can be deleted without storing a second field next to every image.
 *
 * https://res.cloudinary.com/<cloud>/image/upload/v1712/cms/team/abc.jpg
 *   -> { publicId: "cms/team/abc", resourceType: "image" }
 */
export function publicIdFromUrl(
  url: string
): { publicId: string; resourceType: "image" | "video" | "raw" } | null {
  const match = url.match(
    /res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(.+)$/
  );
  if (!match) return null;

  const resourceType = match[1] as "image" | "video" | "raw";
  // Strip the file extension — public IDs do not include it.
  const publicId = match[2].replace(/\.[a-zA-Z0-9]+$/, "");
  return publicId ? { publicId, resourceType } : null;
}
