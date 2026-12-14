import {
  CreateBucketCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const bucket = process.env.S3_BUCKET ?? "lenshub-images";

const globalForS3 = globalThis as unknown as { s3?: S3Client; bucketReady?: Promise<void> };

const client =
  globalForS3.s3 ??
  new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION ?? "us-east-1",
    forcePathStyle: true, // required by self-hosted S3-compatible servers
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY ?? "", secretAccessKey: process.env.S3_SECRET_KEY ?? "" },
  });
if (process.env.NODE_ENV !== "production") globalForS3.s3 = client;

// The bucket is private; images are only reachable through /api/images.
function ensureBucket() {
  globalForS3.bucketReady ??= client
    .send(new HeadBucketCommand({ Bucket: bucket }))
    .then(() => undefined)
    .catch(() => client.send(new CreateBucketCommand({ Bucket: bucket })).then(() => undefined))
    .catch((error) => {
      globalForS3.bucketReady = undefined; // retry on the next call
      throw error;
    });
  return globalForS3.bucketReady;
}

export async function putImage(key: string, body: Buffer) {
  await ensureBucket();
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: "image/webp" }));
}

export async function getImage(key: string) {
  await ensureBucket();
  const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  return result.Body ? { body: result.Body.transformToWebStream(), length: result.ContentLength } : null;
}

// Non-image attachments. Always served as a download, never rendered by the browser.
export async function putFile(key: string, body: Buffer) {
  await ensureBucket();
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: "application/octet-stream" }));
}

export const getFile = getImage;
