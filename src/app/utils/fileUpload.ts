/* eslint-disable @typescript-eslint/array-type */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { Request } from "express";
import multer from "multer";
import { Buffer } from "node:buffer";
import { randomBytes } from "node:crypto";
import { extname } from "path";
import sharp from "sharp";
import { Readable } from "stream";
import { fetch as undiciFetch } from "undici";
import config from "../config";

// --------------------
// S3 Client
// --------------------
const s3 = new S3Client({
  region: config.aws.region,
  credentials: {
    accessKeyId: config.aws.access_key_id,
    secretAccessKey: config.aws.secret_access_key,
  },
});

// --------------------
// Multer (memory)
// --------------------
const storage = multer.memoryStorage();

// --------------------
// Allowed image mime types
// --------------------
const imageMimes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

// --------------------
// File Filter (images only)
// --------------------
export const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  if (file.mimetype.startsWith("image/")) return cb(null, true);
  return cb(new Error("Invalid file type. Only images are allowed."));
};

// --------------------
// Multer instance
// --------------------
export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
});

// --------------------
// Validation
// --------------------
const validateFileSize = (file: Express.Multer.File) => {
  const max = 500 * 1024 * 1024; // 500MB
  if (file.size > max) {
    throw new Error(`File exceeds ${max / (1024 * 1024)} MB limit`);
  }
};

const validateFiles = (files: Express.Multer.File[]) => {
  if (!files?.length) throw new Error("No files provided");
  if (files.length > 10) throw new Error("Max 10 files allowed");
  files.forEach(validateFileSize);
};

// --------------------
// Optimize image (sharp)
// - SVG/GIF unchanged
// - Others -> JPEG compressed
// --------------------
const processFile = async (
  file: Express.Multer.File,
): Promise<{ buffer: Buffer; mimetype: string; extension: string }> => {
  const ext = (extname(file.originalname) || "").toLowerCase();

  // Keep SVG/GIF as-is (sharp sometimes has issues with svg/gif conversions depending on setup)
  if (file.mimetype === "image/svg+xml" || file.mimetype === "image/gif") {
    return {
      buffer: file.buffer,
      mimetype: file.mimetype,
      extension: ext || (file.mimetype === "image/gif" ? ".gif" : ".svg"),
    };
  }

  try {
    const sharpInstance = sharp(file.buffer);

    const buffer = await sharpInstance
      .resize(1200, 800, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();

    return {
      buffer,
      mimetype: "image/jpeg",
      extension: ".jpg",
    };
  } catch {
    return {
      buffer: file.buffer,
      mimetype: file.mimetype,
      extension: ext || ".jpg",
    };
  }
};

// --------------------
// Build URL
// --------------------
const buildUrl = (key: string) => {
  return `https://${config.aws.bucket_name}.s3.${config.aws.region}.amazonaws.com/${key}`;
};

// --------------------
// Upload Single
// --------------------
export const uploadSingleFileToS3 = async (
  file: Express.Multer.File,
  folder = "uploads",
) => {
  validateFileSize(file);

  const processed = await processFile(file);
  const key = `${folder}/${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}${processed.extension}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: config.aws.bucket_name,
      Key: key,
      Body: processed.buffer,
      ContentType: processed.mimetype,
    }),
  );

  return {
    url: buildUrl(key),
    key,
  };
};

// --------------------
// Upload Multiple
// --------------------
export const uploadMultipleFilesToS3 = async (
  files: Express.Multer.File[],
  folder = "uploads",
) => {
  validateFiles(files);

  const MAX_CONCURRENT = 3;
  const uploaded: { url: string; key: string }[] = [];

  try {
    for (let i = 0; i < files.length; i += MAX_CONCURRENT) {
      const batch = files.slice(i, i + MAX_CONCURRENT);
      const results = await Promise.all(
        batch.map((f) => uploadSingleFileToS3(f, folder)),
      );
      uploaded.push(...results);
    }

    return uploaded;
  } catch (e) {
    await Promise.all(
      uploaded.map((u) =>
        s3.send(
          new DeleteObjectCommand({
            Bucket: config.aws.bucket_name,
            Key: u.key,
          }),
        ),
      ),
    );
    throw e;
  }
};

// --------------------
// Delete
// --------------------
export const deleteFileFromS3 = async (key: string) => {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: config.aws.bucket_name,
      Key: key,
    }),
  );
};

// --------------------
// Extract key from URL
// --------------------
export const extractKeyFromUrl = (url: string): string => {
  const bucket = config.aws.bucket_name;
  const region = config.aws.region;

  const patterns = [
    new RegExp(`https://${bucket}\\.s3\\.${region}\\.amazonaws\\.com/(.+)`),
    new RegExp(`https://${bucket}\\.s3-${region}\\.amazonaws\\.com/(.+)`),
  ];

  for (const p of patterns) {
    const m = url.match(p);
    if (m?.[1]) return m[1];
  }

  return url.split("/").slice(3).join("/");
};

// --------------------
// Compatibility
// --------------------
export const uploadToS3 = async (file: Express.Multer.File) => {
  return uploadSingleFileToS3(file, "uploads");
};

// const extFromContentType = (ct?: string) => {
//   const t = (ct || "").toLowerCase();
//   if (t.includes("png")) return ".png";
//   if (t.includes("webp")) return ".webp";
//   if (t.includes("gif")) return ".gif";
//   if (t.includes("svg")) return ".svg";
//   if (t.includes("jpeg") || t.includes("jpg")) return ".jpg";
//   return ".jpg";
// };

// const uploadImageUrlToS3 = async (
//   imageUrl: string,
//   folder = "uploads/products",
// ) => {
//   const buildProxyUrl = (url: string) => {
//     const cleaned = url.replace(/^https?:\/\//, "");
//     return `https://images.weserv.nl/?url=${encodeURIComponent(cleaned)}`;
//   };

//   const download = async (url: string) => {
//     return axios.get(url, {
//       responseType: "arraybuffer",
//       timeout: 30000,
//       maxContentLength: 15 * 1024 * 1024,
//       maxBodyLength: 15 * 1024 * 1024,
//       headers: {
//         "User-Agent":
//           "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
//         Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
//         "Accept-Language": "en-US,en;q=0.9",
//         Referer: "https://www.healthproductsforyou.com/",
//         Origin: "https://www.healthproductsforyou.com",
//       },
//       validateStatus: (s) => s >= 200 && s < 300,
//     });
//   };

//   try {
//     let response;

//     try {
//       // ---------- Try Direct ----------
//       response = await download(imageUrl);
//     } catch (err: any) {
//       if (err?.response?.status === 403) {
//         console.log("403 detected. Trying proxy...");
//         const proxyUrl = buildProxyUrl(imageUrl);
//         response = await download(proxyUrl);
//       } else {
//         throw err;
//       }
//     }

//     const contentType = String(
//       response.headers["content-type"] || "image/jpeg",
//     );

//     let buffer = Buffer.from(response.data);

//     let finalType = contentType;
//     let finalExt = extFromContentType(contentType);

//     // ---------- Optimize ----------
//     if (!contentType.includes("svg") && !contentType.includes("gif")) {
//       try {
//         buffer = await sharp(buffer)
//           .resize(1200, 800, { fit: "inside", withoutEnlargement: true })
//           .jpeg({ quality: 80, mozjpeg: true })
//           .toBuffer();

//         finalType = "image/jpeg";
//         finalExt = ".jpg";
//       } catch (e: any) {
//         console.log("Sharp optimization failed:", e?.message);
//       }
//     }

//     const key = `${folder}/${Date.now()}-${randomBytes(12).toString(
//       "hex",
//     )}${finalExt}`;

//     await s3.send(
//       new PutObjectCommand({
//         Bucket: config.aws.bucket_name,
//         Key: key,
//         Body: buffer,
//         ContentType: finalType,
//       }),
//     );

//     return {
//       url: buildUrl(key),
//       key,
//     };
//   } catch (err: any) {
//     console.log("uploadImageUrlToS3 FINAL FAIL:", {
//       url: imageUrl,
//       message: err?.message,
//       status: err?.response?.status,
//     });

//     // ✅ IMPORTANT: fallback to original URL (bulk import safe)
//     return {
//       url: imageUrl,
//       key: null,
//     };
//   }
// };

const extFromContentType = (ct: string) => {
  const t = (ct || "").toLowerCase();
  if (t.includes("png")) return ".png";
  if (t.includes("webp")) return ".webp";
  if (t.includes("gif")) return ".gif";
  if (t.includes("svg")) return ".svg";
  return ".jpg";
};

// Extract the site's own origin from image URL to use as Referer (bypasses hotlink protection)
const getRefererFromUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;
    const parts = hostname.split(".");
    const mainDomain =
      parts.length > 2 ? `www.${parts.slice(-2).join(".")}` : `www.${hostname}`;
    return `${parsed.protocol}//${mainDomain}/`;
  } catch {
    return "";
  }
};

// --------------------
// Upload image URL → stream directly to S3 via undici
// --------------------

// Helper: attempt a fetch with given URL and headers, return Response or throw
const tryFetch = async (
  url: string,
  extraHeaders: Record<string, string> = {},
) => {
  const res = await undiciFetch(url, {
    method: "GET",
    redirect: "follow",
    signal: AbortSignal.timeout(30000),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      "Accept-Encoding": "gzip, deflate, br",
      "Sec-Fetch-Dest": "image",
      "Sec-Fetch-Mode": "no-cors",
      "Sec-Fetch-Site": "same-origin",
      ...extraHeaders,
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
};

const uploadImageUrlToS3 = async (
  imageUrl: string,
  folder = "uploads/products",
): Promise<{ url: string; key: string | null; uploaded: boolean }> => {
  try {
    const referer = getRefererFromUrl(imageUrl);
    let origin = "";
    try {
      origin = new URL(imageUrl).origin;
    } catch {
      /* ignore */
    }

    // Strategy list: direct with full origin headers → weserv proxy → bare direct
    const strategies: Array<{
      name: string;
      fn: () => ReturnType<typeof tryFetch>;
    }> = [
      {
        name: "direct+origin",
        fn: () =>
          tryFetch(imageUrl, {
            Referer: referer || origin + "/",
            Origin: origin,
          }),
      },
      {
        name: "weserv-proxy",
        fn: () => {
          const cleaned = imageUrl.replace(/^https?:\/\//, "");
          const proxyUrl = `https://images.weserv.nl/?url=${encodeURIComponent(cleaned)}&default=1`;
          return tryFetch(proxyUrl);
        },
      },
      {
        name: "direct-bare",
        fn: () => tryFetch(imageUrl),
      },
    ];

    let res: Awaited<ReturnType<typeof tryFetch>> | null = null;
    let usedStrategy = "";

    for (const strategy of strategies) {
      try {
        res = await strategy.fn();
        usedStrategy = strategy.name;
        break;
      } catch (err: any) {
        console.log(
          `[IMG] Strategy "${strategy.name}" failed (${err?.message}) — trying next…`,
        );
      }
    }

    if (!res) {
      throw new Error("All download strategies failed");
    }

    const rawContentType = String(
      res.headers.get("content-type") || "image/jpeg",
    )
      .split(";")[0]
      .trim();

    // Reject HTML / JSON responses (e.g. error pages served instead of images)
    if (
      rawContentType.includes("text/html") ||
      rawContentType.includes("application/json")
    ) {
      throw new Error(`Unexpected content-type: ${rawContentType}`);
    }

    const isSvgOrGif =
      rawContentType.includes("svg") || rawContentType.includes("gif");
    const finalType = isSvgOrGif ? rawContentType : "image/jpeg";
    const finalExt = isSvgOrGif ? extFromContentType(rawContentType) : ".jpg";
    const key = `${folder}/${Date.now()}-${randomBytes(12).toString("hex")}${finalExt}`;

    // Convert web ReadableStream → Node.js Readable, then pipe through sharp
    //   SVG / GIF  → pipe straight to S3 (no re-encoding)
    //   Everything else → pipe through sharp (resize + JPEG compress) → S3
    const nodeStream = Readable.fromWeb(
      res.body as Parameters<typeof Readable.fromWeb>[0],
    );
    let uploadBody: Readable;
    if (isSvgOrGif) {
      uploadBody = nodeStream;
    } else {
      const sharpTransform = sharp()
        .resize(1200, 800, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true });
      uploadBody = nodeStream.pipe(sharpTransform);
    }

    const uploader = new Upload({
      client: s3,
      params: {
        Bucket: config.aws.bucket_name,
        Key: key,
        Body: uploadBody,
        ContentType: finalType,
      },
    });

    await uploader.done();

    const s3Url = buildUrl(key);
    console.log(`[IMG] ✅ Uploaded (${usedStrategy}): ${s3Url}`);
    return { url: s3Url, key, uploaded: true };
  } catch (err: any) {
    console.error("[IMG] ❌ Upload FAILED:", {
      url: imageUrl,
      reason: err?.message,
    });
    // Graceful fallback: keep original URL so the product record is not lost
    return { url: imageUrl, key: null, uploaded: false };
  }
};

// --------------------
// Allowed document mime types
// --------------------
const documentMimes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

// --------------------
// Document File Filter
// --------------------
const documentFileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (documentMimes.includes(file.mimetype)) {
    return cb(null, true);
  }
  return cb(new Error("Only PDF, DOC, DOCX, XLS, XLSX files are allowed."));
};

// --------------------
// Document Upload Multer
// --------------------
const documentUpload = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const fileUpload = {
  upload,
  uploadToS3,
  documentUpload,
  uploadSingleFileToS3,
  uploadMultipleFilesToS3,
  deleteFileFromS3,
  extractKeyFromUrl,
  uploadImageUrlToS3,
};
