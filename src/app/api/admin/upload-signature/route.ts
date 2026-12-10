import { NextRequest, NextResponse } from "next/server";
import cloudinary, { isCloudinaryConfigured } from "@/lib/cloudinary";
import { requireAdminApi } from "@/lib/admin-auth";

/**
 * Hands the admin console a short-lived Cloudinary upload signature.
 *
 * This replaces the old unsigned upload preset: the preset was shipped in the
 * client bundle, so anyone could upload into our Cloudinary account. Now only a
 * signed-in admin can obtain upload credentials, while the file itself still
 * goes browser -> Cloudinary directly (so the 4.5MB serverless body limit
 * never applies).
 */
const ALLOWED_FOLDERS = new Set([
  "projects",
  "clients",
  "testimonials",
  "team",
  "documents",
  "blog",
  "products",
  "settings",
  "misc",
]);

export async function POST(req: NextRequest) {
  if (!isCloudinaryConfigured) {
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  }

  const { error } = await requireAdminApi();
  if (error) return error;

  const { folder } = await req.json().catch(() => ({ folder: "misc" }));
  const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : "misc";

  const timestamp = Math.round(Date.now() / 1000);
  const params = { folder: `cms/${safeFolder}`, timestamp };

  const signature = cloudinary.utils.api_sign_request(
    params,
    process.env.CLOUDINARY_API_SECRET as string
  );

  return NextResponse.json({
    ...params,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
}
