import "server-only";

import crypto from "crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { del, put } from "@vercel/blob";

const MAX_SIZE_MB = Number(process.env.UPLOAD_MAX_MB ?? "8");
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

const getStorageProvider = () => (process.env.STORAGE_PROVIDER ?? "").toLowerCase();

const sanitizeFileName = (value: string) => value.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);

const getFileExtension = (file: File) => {
  const byType = ALLOWED_IMAGE_TYPES[file.type];
  if (byType) {
    return byType;
  }

  const rawExtension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp"].includes(rawExtension)) {
    return rawExtension === "jpeg" ? "jpg" : rawExtension;
  }

  return "";
};

const createS3Client = () =>
  new S3Client({
    region: process.env.S3_REGION,
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? ""
    },
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true"
  });

const extractS3KeyFromUrl = (url: string) => {
  const bucket = process.env.S3_BUCKET ?? "";
  if (!bucket) {
    return null;
  }

  const publicBase = process.env.S3_PUBLIC_BASE_URL?.replace(/\/$/, "");
  if (publicBase && url.startsWith(`${publicBase}/`)) {
    return decodeURIComponent(url.slice(publicBase.length + 1));
  }

  const endpoint = process.env.S3_ENDPOINT?.replace(/\/$/, "");
  if (endpoint && url.startsWith(`${endpoint}/`)) {
    const rawPath = url.slice(endpoint.length + 1);
    const bucketPrefix = `${bucket}/`;
    const key = rawPath.startsWith(bucketPrefix) ? rawPath.slice(bucketPrefix.length) : rawPath;
    return decodeURIComponent(key);
  }

  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/^\/+/, "");
    if (!path) {
      return null;
    }

    if (path.startsWith(`${bucket}/`)) {
      return decodeURIComponent(path.slice(bucket.length + 1));
    }

    return decodeURIComponent(path);
  } catch {
    return null;
  }
};

export function isStorageConfigured() {
  const provider = getStorageProvider();
  if (provider === "vercel_blob") {
    return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  }

  if (provider === "s3") {
    return Boolean(
      process.env.S3_BUCKET &&
        process.env.S3_REGION &&
        process.env.S3_ACCESS_KEY_ID &&
        process.env.S3_SECRET_ACCESS_KEY
    );
  }

  return false;
}

export async function uploadImageFile(file: File, folder: string) {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    throw new Error("Geen bestand ontvangen.");
  }

  const extension = getFileExtension(file);
  if (!extension) {
    throw new Error("Ongeldig bestandstype. Gebruik jpg, png of webp.");
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new Error(`Bestand te groot. Maximaal ${MAX_SIZE_MB}MB.`);
  }

  const provider = getStorageProvider();
  const baseName = sanitizeFileName(file.name.split(".")[0] ?? "upload");
  const key = `${folder}/${Date.now()}-${crypto.randomUUID()}-${baseName}.${extension}`;

  if (provider === "vercel_blob") {
    const blob = await put(key, file, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN
    });

    return blob.url;
  }

  if (provider === "s3") {
    const client = createS3Client();

    const body = Buffer.from(await file.arrayBuffer());
    const bucket = process.env.S3_BUCKET ?? "";

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: file.type || "application/octet-stream"
      })
    );

    const publicBase = process.env.S3_PUBLIC_BASE_URL;
    if (publicBase) {
      return `${publicBase.replace(/\/$/, "")}/${key}`;
    }

    if (process.env.S3_ENDPOINT) {
      return `${process.env.S3_ENDPOINT.replace(/\/$/, "")}/${bucket}/${key}`;
    }

    return `https://${bucket}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;
  }

  throw new Error("Storage provider niet geconfigureerd. Stel STORAGE_PROVIDER in op vercel_blob of s3.");
}

export async function deleteStoredFileByUrl(url: string) {
  if (!url || url.startsWith("/")) {
    return;
  }

  const provider = getStorageProvider();

  if (provider === "vercel_blob") {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return;
    }

    await del(url, { token });
    return;
  }

  if (provider === "s3") {
    const bucket = process.env.S3_BUCKET ?? "";
    const key = extractS3KeyFromUrl(url);
    if (!bucket || !key) {
      return;
    }

    const client = createS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key
      })
    );
  }
}
