"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const pharmacy_controller_1 = require("../controllers/pharmacy.controller");
const router = (0, express_1.Router)();
// Endpoint to seed mock pharmacies and inventories
router.post("/seed", pharmacy_controller_1.PharmacyController.seedFulfillmentData);
// Endpoint to get all registered pharmacies
router.get("/", pharmacy_controller_1.PharmacyController.getAllPharmacies);
exports.default = router;
