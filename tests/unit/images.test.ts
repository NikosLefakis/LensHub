import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { processImage } from "@/lib/images";
import { imageUrl } from "@/lib/storage-url";

const solid = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#ffc93c" } });

describe("processImage", () => {
  it("shrinks big photos to 1600px and makes a 640px square thumbnail, both webp", async () => {
    const out = await processImage(await solid(3000, 2000).jpeg().toBuffer());
    expect(out).not.toBeNull();
    const full = await sharp(out!.full).metadata();
    const thumb = await sharp(out!.thumb).metadata();
    expect([full.format, full.width, full.height]).toEqual(["webp", 1600, 1067]);
    expect([thumb.format, thumb.width, thumb.height]).toEqual(["webp", 640, 640]);
  });

  it("does not enlarge small photos", async () => {
    const out = await processImage(await solid(400, 300).png().toBuffer());
    expect((await sharp(out!.full).metadata()).width).toBe(400);
  });

  it("strips EXIF metadata", async () => {
    const withExif = await solid(200, 200).jpeg().withExif({ IFD0: { Copyright: "secret" } }).toBuffer();
    const out = await processImage(withExif);
    expect((await sharp(out!.full).metadata()).exif).toBeUndefined();
  });

  it("rejects non-image data and unsupported formats", async () => {
    expect(await processImage(Buffer.from("not an image"))).toBeNull();
    expect(await processImage(await solid(50, 50).gif().toBuffer())).toBeNull();
  });
});

describe("imageUrl", () => {
  it("builds full and thumbnail urls", () => {
    expect(imageUrl("abc/0")).toBe("/api/images/abc/0.webp");
    expect(imageUrl("abc/0", "thumb")).toBe("/api/images/abc/0-thumb.webp");
  });
});
