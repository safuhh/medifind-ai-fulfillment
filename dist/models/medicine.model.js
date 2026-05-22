"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Medicine = void 0;
const mongoose_1 = require("mongoose");
const db_config_1 = require("../config/db.config");
const MedicineSchema = new mongoose_1.Schema({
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
    sellerId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });
// Bind this model to the main database connection
exports.Medicine = db_config_1.mainConnection.model("Medicine", MedicineSchema, "medicines");
