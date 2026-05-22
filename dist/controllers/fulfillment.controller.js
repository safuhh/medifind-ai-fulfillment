"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FulfillmentController = void 0;
const fulfillment_service_1 = require("../services/fulfillment.service");
const fulfillment_model_1 = require("../models/fulfillment.model");
const user_model_1 = require("../models/user.model");
class FulfillmentController {
    /**
     * Evaluates prescription availability and returns optimized split recommendations.
     * POST /api/ai/fulfillment/optimize
     */
    static async optimizePrescription(req, res, next) {
        try {
            const { prescriptionId, patientId, medicines, patientCoords } = req.body;
            if (!prescriptionId || !patientId || !medicines || !Array.isArray(medicines)) {
                res.status(400).json({
                    status: "fail",
                    message: "Required parameters: prescriptionId, patientId, and medicines (array of strings)",
                });
                return;
            }
            const plan = await fulfillment_service_1.FulfillmentService.optimizeFulfillment(prescriptionId, patientId, medicines, patientCoords);
            res.status(201).json({
                status: "success",
                data: plan,
            });
        }
        catch (error) {
            res.status(422).json({
                status: "fail",
                message: error.message,
            });
        }
    }
    /**
     * Retrieves detailed fulfillment splits by prescription ID.
     * GET /api/ai/fulfillment/prescription/:prescriptionId
     */
    static async getFulfillmentDetails(req, res, next) {
        try {
            const { prescriptionId } = req.params;
            const plan = await fulfillment_model_1.Fulfillment.findOne({ prescriptionId }).populate({ path: "splits.pharmacyId", model: user_model_1.User });
            if (!plan) {
                res.status(404).json({
                    status: "fail",
                    message: "Fulfillment plan not found for this prescription ID",
                });
                return;
            }
            res.status(200).json({
                status: "success",
                data: plan,
            });
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * Confirms fulfillment and blocks medicine orders.
     * PATCH /api/ai/fulfillment/:id/confirm
     */
    static async confirmFulfillment(req, res, next) {
        try {
            const { id } = req.params;
            const plan = await fulfillment_model_1.Fulfillment.findById(id);
            if (!plan) {
                res.status(404).json({
                    status: "fail",
                    message: "Fulfillment plan not found",
                });
                return;
            }
            plan.status = "confirmed";
            await plan.save();
            res.status(200).json({
                status: "success",
                message: "Fulfillment plan confirmed successfully",
                data: plan,
            });
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * Directly calculates optimal splits from provided prescription and inventory lists.
     * POST /api/ai/fulfillment/planner
     */
    static async planPrescription(req, res, next) {
        try {
            const { prescription, pharmacies } = req.body;
            if (!prescription || !Array.isArray(prescription)) {
                res.status(400).json({
                    status: "fail",
                    message: "Required parameter: 'prescription' must be an array of strings",
                });
                return;
            }
            if (!pharmacies || !Array.isArray(pharmacies)) {
                res.status(400).json({
                    status: "fail",
                    message: "Required parameter: 'pharmacies' must be an array of pharmacy objects",
                });
                return;
            }
            const planResult = await fulfillment_service_1.FulfillmentService.planFulfillment(prescription, pharmacies);
            res.status(200).json(planResult);
        }
        catch (error) {
            res.status(422).json({
                status: "fail",
                message: error.message,
            });
        }
    }
}
exports.FulfillmentController = FulfillmentController;
