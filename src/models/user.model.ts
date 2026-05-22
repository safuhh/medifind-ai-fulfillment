import { Schema, Document, Types } from "mongoose";
import { mainConnection } from "../config/db.config";

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  image?: string;
  role: "user" | "admin" | "seller" | "delivery_boy" | "doctor";
  isBlocked: boolean;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    image: { type: String },
    role: {
      type: String,
      enum: ["user", "admin", "seller", "delivery_boy", "doctor"],
      default: "user",
    },
    isBlocked: { type: Boolean, default: false },
    location: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
      },
    },
  },
  { timestamps: true }
);

export const User = mainConnection.model<IUser>("User", UserSchema, "users");
