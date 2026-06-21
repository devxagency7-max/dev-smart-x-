import { NextRequest, NextResponse } from "next/server";
import { uploadToCloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";

export const config = {
  api: { bodyParser: { sizeLimit: "20mb" } },
};

export async function POST(req: NextRequest) {
  if (!isCloudinaryConfigured) {
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  const folder = (formData.get("folder") as string) || "misc";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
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
