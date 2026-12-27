import { File } from "node:buffer";
import { requireApiAdmin } from "@/lib/api-auth";
import { NextResponse } from "next/server";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.response) return auth.response;

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    console.error("IMGBB_API_KEY is not configured");
    return NextResponse.json(
      { error: "Image upload is not configured" },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json({ error: "An image is required" }, { status: 400 });
    }

    if (image.size > MAX_IMAGE_SIZE || !ALLOWED_IMAGE_TYPES.has(image.type)) {
      return NextResponse.json(
        { error: "Upload a PNG, JPEG, or WEBP image up to 5 MB" },
        { status: 400 }
      );
    }

    const uploadData = new FormData();
    uploadData.set("image", image);
    uploadData.set("key", apiKey);

    const uploadResponse = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: uploadData,
    });

    if (!uploadResponse.ok) {
      console.error("Image host rejected upload:", uploadResponse.status);
      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 502 }
      );
    }

    const result: unknown = await uploadResponse.json();
    if (
      typeof result !== "object" ||
      result === null ||
      !("data" in result) ||
      typeof result.data !== "object" ||
      result.data === null ||
      !("url" in result.data) ||
      typeof result.data.url !== "string"
    ) {
      console.error("Image host returned an invalid response");
      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: result.data.url });
  } catch (error) {
    console.error("Image upload request failed:", error);
    return NextResponse.json(
      { error: "Image upload failed" },
      { status: 502 }
    );
  }
}
