import { NextRequest, NextResponse } from "next/server";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  publicIdFromUrl,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { requireAdminApi } from "@/lib/admin-auth";

const MAX_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
]);

/** Server-side upload fallback (admin only). Large files use the signed direct path. */
export async function POST(req: NextRequest) {
  if (!isCloudinaryConfigured) {
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  }

  const { error } = await requireAdminApi();
  if (error) return error;

  const formData = await req.formData();
  const file = formData.get("file");
  const folder = (formData.get("folder") as string) || "misc";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File exceeds the 10MB limit" }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeFolder = `cms/${folder.replace(/[^a-z0-9_-]/gi, "-").toLowerCase()}`;

  try {
    const { url, publicId } = await uploadToCloudinary(buffer, safeFolder);
    return NextResponse.json({ url, publicId });
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

/** Removes an orphaned asset from Cloudinary when an admin clears a media field. */
export async function DELETE(req: NextRequest) {
  if (!isCloudinaryConfigured) {
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  }

  const { error } = await requireAdminApi();
  if (error) return error;

  const { url } = await req.json().catch(() => ({ url: null }));
  const parsed = typeof url === "string" ? publicIdFromUrl(url) : null;
  if (!parsed) {
    return NextResponse.json({ error: "Not a recognised Cloudinary URL" }, { status: 400 });
  }

  try {
    await deleteFromCloudinary(parsed.publicId, parsed.resourceType);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Cloudinary delete error:", err);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
