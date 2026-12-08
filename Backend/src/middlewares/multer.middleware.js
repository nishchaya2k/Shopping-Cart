import multer from "multer";
import { ApiError } from "../utils/ApiError.js";
import { MAX_IMAGE_SIZE_MB } from "../constants.js";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Files stay in memory (not on disk): Vercel can't write files,
// and the image goes straight on to Cloudinary anyway.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, "Image must be a JPG, PNG or WebP file"));
  },
});

/**
 * Reads one optional image from the "image" form field into req.file.
 * Turns upload problems (too big, wrong type) into clear 400 errors.
 */
export const uploadImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (!error) return next();
    if (error.code === "LIMIT_FILE_SIZE") {
      return next(
        new ApiError(400, `Image must be ${MAX_IMAGE_SIZE_MB} MB or smaller`)
      );
    }
    next(error instanceof ApiError ? error : new ApiError(400, error.message));
  });
};
