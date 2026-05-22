"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Fulfillment = void 0;
const mongoose_1 = require("mongoose");
const FulfillmentSchema = new mongoose_1.Schema({
    prescriptionId: {
        type: String,
        required: true,
        index: true,
    },
    patientId: {
        type: String,
        required: true,
        index: true,
    },
    originalMedicines: [{
            type: String,
            required: true,
        }],
    unavailableMedicines: [{
            type: String,
        }],
    splits: [{
            pharmacyId: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },
            pharmacyName: {
                type: String,
                required: true,
            },
            medicines: [{
                    name: { type: String, required: true },
                    genericName: { type: String, required: true },
                    price: { type: Number, required: true },
                    quantity: { type: Number, required: true, default: 1 },
                }],
            subtotal: {
                type: Number,
                required: true,
            },
        }],
    totalAmount: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "confirmed", "completed", "cancelled"],
        default: "pending",
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});
exports.Fulfillment = (0, mongoose_1.model)("Fulfillment", FulfillmentSchema);
