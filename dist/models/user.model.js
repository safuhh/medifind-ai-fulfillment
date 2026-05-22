"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = require("mongoose");
const db_config_1 = require("../config/db.config");
const UserSchema = new mongoose_1.Schema({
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
}, { timestamps: true });
exports.User = db_config_1.mainConnection.model("User", UserSchema, "users");
