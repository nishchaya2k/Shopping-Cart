import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "./ApiError.js";

const isConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );

/**
 * Uploads an image (multer's req.file, kept in memory) to Cloudinary
 * and returns its https URL.
 */
export const uploadOnCloudinary = async (file) => {
  if (!isConfigured()) {
    throw new ApiError(
      503,
      "Image upload isn't set up yet: add the CLOUDINARY_* keys to the backend .env"
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  // Images are made at most 1000px wide and served in a good, small format
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "shopping-cart/products",
          resource_type: "image",
          transformation: [
            {
              width: 1000,
              crop: "limit",
              quality: "auto",
              fetch_format: "auto",
            },
          ],
        },
        (error, uploaded) => (error ? reject(error) : resolve(uploaded))
      )
      .end(file.buffer);
  }).catch((error) => {
    throw new ApiError(502, `Image upload failed: ${error.message}`);
  });

  return result.secure_url;
};
