import { Schema, Document, Types } from "mongoose";
import { mainConnection } from "../config/db.config";

export interface ICart extends Document {
  userId: Types.ObjectId;
  items: Array<{
    medicineId: Types.ObjectId;
    quantity: number;
    prescribedQty?: number;
  }>;
}

const cartSchema = new Schema<ICart>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  items: [
    {
      medicineId: {
        type: Schema.Types.ObjectId,
        ref: "Medicine",
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        default: 1,
      },
      prescribedQty: {
        type: Number,
      },
    },
  ],
}, { timestamps: true });

export const Cart = mainConnection.model<ICart>(
  "Cart",
  cartSchema,
  "carts"
);
