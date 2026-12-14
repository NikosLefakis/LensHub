import sharp from "sharp";

export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const allowedFormats = new Set(["jpeg", "png", "webp"]);

export type ProcessedImage = { full: Buffer; thumb: Buffer };

// Re-encoding drops EXIF data (including GPS location) and anything hidden in the original file.
export async function processImage(input: Buffer): Promise<ProcessedImage | null> {
  try {
    const base = sharp(input, { limitInputPixels: 60_000_000 });
    const { format } = await base.metadata();
    if (!format || !allowedFormats.has(format)) return null;
    const [full, thumb] = await Promise.all([
      base.clone().rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
      base.clone().rotate().resize(640, 640, { fit: "cover" }).webp({ quality: 78 }).toBuffer(),
    ]);
    return { full, thumb };
  } catch {
    return null;
  }
}

const AVATAR_SIZE = 320;

// Square, centred crop; EXIF stripped like every other upload.
export async function processAvatar(input: Buffer): Promise<Buffer | null> {
  try {
    const base = sharp(input, { limitInputPixels: 60_000_000 });
    const { format } = await base.metadata();
    if (!format || !allowedFormats.has(format)) return null;
    return await base.rotate().resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover" }).webp({ quality: 82 }).toBuffer();
  } catch {
    return null;
  }
}
