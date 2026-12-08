import mongoose, { Schema } from "mongoose";
import { LOW_STOCK_THRESHOLD } from "../constants.js";

const productSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    // Selling price
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    // Original price shown with a strike-through. null = no discount
    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
    },
    // Who took the photo (real photos only), shown under the image
    imageCredit: {
      text: String,
      url: String,
    },
    brand: {
      type: String,
      trim: true,
    },
    gender: {
      type: String,
      enum: ["men", "women", "unisex"],
      default: "unisex",
      index: true,
    },
    color: {
      type: String,
      trim: true,
      lowercase: true,
    },
    sizes: [String],
    material: {
      type: String,
      trim: true,
    },
    // e.g. ["office", "party"], ["beach", "summer"]
    occasions: [String],
    // Extra search words, e.g. ["denim", "oversized"]
    tags: [String],
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    rating: {
      rate: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
    // "isNew" is reserved by Mongoose, so this is isNewArrival
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    // Hide a product from the store without deleting it
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        // Frontend uses `id`, not `_id`
        delete ret._id;
        return ret;
      },
    },
  }
);

productSchema.index({ price: 1 });
productSchema.index({ "rating.rate": -1 });

productSchema.virtual("discountPercent").get(function () {
  if (!this.compareAtPrice || this.compareAtPrice <= this.price) return 0;
  return Math.round((1 - this.price / this.compareAtPrice) * 100);
});

// "in_stock" | "low_stock" | "out_of_stock"
productSchema.virtual("stockStatus").get(function () {
  if (this.stock <= 0) return "out_of_stock";
  if (this.stock <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
});

export const Product = mongoose.model("Product", productSchema);
