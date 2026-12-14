import { getImage } from "@/lib/storage";

const keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/\d{1,2}(-thumb)?\.webp$/;

export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!keyPattern.test(key)) return new Response("Not found", { status: 404 });
  try {
    const image = await getImage(key);
    if (!image) return new Response("Not found", { status: 404 });
    return new Response(image.body, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        ...(image.length ? { "Content-Length": String(image.length) } : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
