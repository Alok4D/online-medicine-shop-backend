/* eslint-disable @typescript-eslint/no-explicit-any */
import multer from "multer";
import ApiError from "../errors/apiError";

const storage = multer.memoryStorage();

export const csvUpload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB max file size
  },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === "text/csv" ||
      file.originalname.toLowerCase().endsWith(".csv");

    if (!isCsv) {
      return cb(new ApiError(400, "Only CSV files are allowed") as any, false);
    }

    cb(null, true);
  },
});
