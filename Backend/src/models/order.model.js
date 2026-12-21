import mongoose, { Schema } from "mongoose";
import { ORDER_STATUSES } from "../constants.js";

// A copy of the product at the time of purchase, so the order stays the
// same even if the product's price or title changes later.
const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    // Each item ships on its own, because one order can hold products from
    // different sellers. The seller of the product moves it along.
    status: { type: String, enum: ORDER_STATUSES, default: "placed" },
    shippedAt: { type: Date },
    deliveredAt: { type: Date },
  },
  { _id: false }
);

const addressSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: [
        (items) => items.length > 0,
        "An order needs at least one item",
      ],
    },
    shippingAddress: { type: addressSchema, required: true },
    totals: {
      itemCount: Number,
      subtotal: Number,
      shipping: Number,
      tax: Number,
      total: Number,
    },
    // No real payments yet: every order is "pay on delivery"
    paymentMethod: {
      type: String,
      enum: ["cash_on_delivery"],
      default: "cash_on_delivery",
    },
    // Overall status, worked out from the items (see orderStatusFromItems)
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "placed",
    },
  },
  {
    timestamps: true,
    // Two sellers updating the same order at once: the second save fails
    // instead of silently undoing the first one's change
    optimisticConcurrency: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

// Seller order lists look orders up by the products in them
orderSchema.index({ "items.product": 1, createdAt: -1 });

export const Order = mongoose.model("Order", orderSchema);
