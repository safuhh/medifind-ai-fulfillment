"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PharmacyController = void 0;
const pharmacy_model_1 = require("../models/pharmacy.model"); // Re-exported User
class PharmacyController {
    /**
     * Seeding is deprecated because the service connects directly to the main database.
     * POST /api/ai/pharmacy/seed
     */
    static async seedFulfillmentData(req, res, next) {
        res.status(400).json({
            status: "fail",
            message: "Seeding is deprecated. The microservice is directly connected to the main database.",
        });
    }
    /**
     * Retrieves all active pharmacies (sellers) from the main database.
     * GET /api/ai/pharmacy
     */
    static async getAllPharmacies(req, res, next) {
        try {
            const pharmacies = await pharmacy_model_1.Pharmacy.find({ role: "seller", isBlocked: false });
            res.status(200).json({
                status: "success",
                results: pharmacies.length,
                data: { pharmacies },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.PharmacyController = PharmacyController;
