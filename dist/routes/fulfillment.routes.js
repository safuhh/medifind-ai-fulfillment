"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fulfillment_controller_1 = require("../controllers/fulfillment.controller");
const router = (0, express_1.Router)();
// Endpoint to compute optimal pharmacy splits
router.post("/optimize", fulfillment_controller_1.FulfillmentController.optimizePrescription);
// Endpoint for direct pharmacy fulfillment planner
router.post("/planner", fulfillment_controller_1.FulfillmentController.planPrescription);
// Endpoint to fetch splits details by prescriptionId
router.get("/prescription/:prescriptionId", fulfillment_controller_1.FulfillmentController.getFulfillmentDetails);
// Endpoint to confirm a split plan
router.patch("/:id/confirm", fulfillment_controller_1.FulfillmentController.confirmFulfillment);
exports.default = router;
