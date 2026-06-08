import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client, R2_BUCKET, isR2Configured } from "@/lib/r2";

export async function GET(req: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  if (!isR2Configured || !r2Client) {
    return NextResponse.json({ error: "R2 storage is not configured" }, { status: 503 });
  }

  const { key } = await params;
  const objectKey = key.map(decodeURIComponent).join("/");

  const signedUrl = await getSignedUrl(
    r2Client,
    new GetObjectCommand({ Bucket: R2_BUCKET, Key: objectKey }),
    { expiresIn: 3600 }
  );

  return NextResponse.redirect(signedUrl);
}
