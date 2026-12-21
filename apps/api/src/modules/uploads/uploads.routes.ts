import path from "node:path";
import crypto from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { AppError, asyncHandler, sendSuccess } from "../../utils/errors.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

const uploadsDir = path.resolve(process.cwd(), "uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new AppError(400, "INVALID_FILE_TYPE", "Only JPG, PNG, WebP, and AVIF images are allowed."));
    }
    cb(null, true);
  },
});

router.post(
  "/",
  requireAuth,
  upload.array("images", 10),
  asyncHandler(async (req, res) => {
    const files = (req.files as Express.Multer.File[]) ?? [];
    if (files.length === 0) {
      throw new AppError(400, "NO_FILES", "Please select at least one image to upload.");
    }
    const uploaded = files.map((file) => ({
      imageUrl: `/uploads/${file.filename}`,
      storageKey: file.filename,
      size: file.size,
      mimeType: file.mimetype,
    }));
    return sendSuccess(res, uploaded, 201);
  })
);

export default router;
