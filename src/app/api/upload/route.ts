import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { r2Client, R2_BUCKET, isR2Configured } from "@/lib/r2";

export async function POST(req: NextRequest) {
  if (!isR2Configured || !r2Client) {
    return NextResponse.json({ error: "R2 storage is not configured" }, { status: 503 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  const folder = (formData.get("folder") as string) || "misc";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "-").toLowerCase();
  const safeName = file.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase();
  const key = `cms/${safeFolder}/${Date.now()}-${safeName}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    })
  );

  const publicBase = process.env.R2_PUBLIC_URL;
  const url = publicBase ? `${publicBase}/${key}` : `/api/image/${encodeURIComponent(key)}`;
  return NextResponse.json({ url });
}
