import { Schema, Document, Types } from "mongoose";
import { mainConnection } from "../config/db.config";

export interface IMedicine extends Document {
  name: string;
  genericName?: string;
  brand: string;
  description?: string;
  category: string;
  pricing: {
    mrp: number;
    sellingPrice: number;
    gst?: number;
  };
  stock: number;
  sellerId: Types.ObjectId;
  isActive: boolean;
}

const MedicineSchema = new Schema<IMedicine>({
  name: { type: String, required: true, trim: true },
  genericName: { type: String },
  brand: { type: String, required: true },
  description: { type: String },
  category: { type: String, required: true, lowercase: true },
  pricing: {
    mrp: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    gst: { type: Number, default: 0 },
  },
  stock: { type: Number, default: 0 },
  sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Bind this model to the main database connection
export const Medicine = mainConnection.model<IMedicine>("Medicine", MedicineSchema, "medicines");
