"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FulfillmentService = void 0;
const medicine_model_1 = require("../models/medicine.model");
const pharmacy_model_1 = require("../models/pharmacy.model"); // Re-exported User
const fulfillment_model_1 = require("../models/fulfillment.model");
const rag_service_1 = require("./rag.service");
const mongoose_1 = require("mongoose");
// Haversine distance utility
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) *
            Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
// Regex escape utility to prevent injection
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
class FulfillmentService {
    /**
     * Generates an optimal split plan mapping medicines to the minimum number of pharmacies.
     * Ties are broken by distance. Returns both the splits and unavailable items.
     */
    static async optimizeFulfillment(prescriptionId, patientId, medicinesList, patientCoords) {
        if (!medicinesList || medicinesList.length === 0) {
            throw new Error("Prescription medicine list cannot be empty");
        }
        // 1. Resolve patient coordinates
        let resolvedPatientCoords = patientCoords || [72.8777, 19.0760]; // Fallback coordinates
        if (!patientCoords && patientId) {
            try {
                const patient = await pharmacy_model_1.Pharmacy.findById(patientId); // Query main DB User
                if (patient && patient.location && patient.location.coordinates && patient.location.coordinates.length === 2) {
                    // MongoDB coordinates: [lng, lat]
                    resolvedPatientCoords = [patient.location.coordinates[1], patient.location.coordinates[0]]; // [lat, lng]
                }
            }
            catch (err) {
                console.error("⚠️ Failed to load patient location from DB, using defaults:", err);
            }
        }
        // 2. Resolve medicines and load live catalog matches from the main database
        const resolvedMeds = await Promise.all(medicinesList.map(async (med) => {
            const generic = await rag_service_1.RAGService.resolveGenericName(med);
            return {
                originalName: med,
                genericName: generic,
            };
        }));
        // Map to hold providers for each requested medicine
        const medicineToPharmaciesMap = new Map();
        const unavailableMedicines = [];
        // Find live products in the main database
        for (const rMed of resolvedMeds) {
            const matchKey = rMed.originalName;
            const escapedOriginal = escapeRegExp(rMed.originalName);
            const escapedGeneric = escapeRegExp(rMed.genericName);
            // Query active medicines with stock from main database
            const matchedMeds = await medicine_model_1.Medicine.find({
                isActive: true,
                stock: { $gt: 0 },
                $or: [
                    { name: { $regex: new RegExp("^" + escapedOriginal + "$", "i") } },
                    { genericName: { $regex: new RegExp("^" + escapedOriginal + "$", "i") } },
                    { name: { $regex: new RegExp("^" + escapedGeneric + "$", "i") } },
                    { genericName: { $regex: new RegExp("^" + escapedGeneric + "$", "i") } },
                ],
            });
            if (matchedMeds.length === 0) {
                unavailableMedicines.push(matchKey);
                continue;
            }
            // Fetch corresponding sellers from main database User collection
            const sellerIds = matchedMeds.map((m) => m.sellerId);
            const sellers = await pharmacy_model_1.Pharmacy.find({
                _id: { $in: sellerIds },
                role: "seller",
                isBlocked: false,
            });
            const providers = [];
            for (const item of matchedMeds) {
                const seller = sellers.find((s) => s._id.toString() === item.sellerId.toString());
                if (!seller)
                    continue;
                let distance = 0;
                if (seller.location && seller.location.coordinates && seller.location.coordinates.length === 2) {
                    distance = calculateDistance(resolvedPatientCoords[0], resolvedPatientCoords[1], seller.location.coordinates[1], seller.location.coordinates[0]);
                }
                const basePrice = item.pricing.sellingPrice;
                const gst = item.pricing.gst || 0;
                const finalPrice = basePrice + (basePrice * gst) / 100;
                providers.push({
                    pharmacyId: seller._id.toString(),
                    pharmacyName: seller.name,
                    price: finalPrice,
                    stockQuantity: item.stock,
                    originalMatch: item.name,
                    genericMatch: item.genericName || rMed.genericName,
                    distance: parseFloat(distance.toFixed(2)),
                });
            }
            if (providers.length === 0) {
                unavailableMedicines.push(matchKey);
            }
            else {
                medicineToPharmaciesMap.set(matchKey, providers);
            }
        }
        // 3. Greedy Set Cover Algorithm with Geolocation Proximity tie-breaking
        const uncoveredMedicines = new Set(resolvedMeds.map((rm) => rm.originalName).filter((name) => !unavailableMedicines.includes(name)));
        const selectedSplitsMap = new Map();
        while (uncoveredMedicines.size > 0) {
            let bestPharmacyId = "";
            let bestPharmacyName = "";
            let bestCoverage = [];
            let bestPharmacyDistance = Infinity;
            let bestPharmacyCost = Infinity;
            // Extract unique pharmacy IDs from active providers
            const allPharmacies = new Set();
            uncoveredMedicines.forEach((med) => {
                const providers = medicineToPharmaciesMap.get(med) || [];
                providers.forEach((p) => allPharmacies.add(p.pharmacyId));
            });
            for (const pharmacyId of allPharmacies) {
                const coverage = [];
                let pharmacyName = "";
                let distance = Infinity;
                let totalCostForMatched = 0;
                for (const uncoveredMed of uncoveredMedicines) {
                    const providers = medicineToPharmaciesMap.get(uncoveredMed) || [];
                    const hasStock = providers.find((p) => p.pharmacyId === pharmacyId);
                    if (hasStock) {
                        coverage.push(uncoveredMed);
                        pharmacyName = hasStock.pharmacyName;
                        distance = hasStock.distance;
                        totalCostForMatched += hasStock.price;
                    }
                }
                // Prioritize maximum coverage first, then minimum distance as a tie-breaker, then lowest total cost
                const isBetterCoverage = coverage.length > bestCoverage.length;
                const isSameCoverageBetterDistance = coverage.length === bestCoverage.length && distance < bestPharmacyDistance;
                const isSameCoverageSameDistanceBetterCost = coverage.length === bestCoverage.length && distance === bestPharmacyDistance && totalCostForMatched < bestPharmacyCost;
                if (isBetterCoverage || isSameCoverageBetterDistance || isSameCoverageSameDistanceBetterCost) {
                    bestCoverage = coverage;
                    bestPharmacyId = pharmacyId;
                    bestPharmacyName = pharmacyName;
                    bestPharmacyDistance = distance;
                    bestPharmacyCost = totalCostForMatched;
                }
            }
            if (bestCoverage.length === 0) {
                break; // Fail-safe to avoid infinite loop
            }
            const itemsList = [];
            let subtotal = 0;
            for (const medName of bestCoverage) {
                const providers = medicineToPharmaciesMap.get(medName) || [];
                const providerInfo = providers.find((p) => p.pharmacyId === bestPharmacyId);
                itemsList.push({
                    name: providerInfo.originalMatch,
                    genericName: providerInfo.genericMatch,
                    price: parseFloat(providerInfo.price.toFixed(2)),
                    quantity: 1, // Default quantity is 1
                });
                subtotal += providerInfo.price;
                uncoveredMedicines.delete(medName);
            }
            selectedSplitsMap.set(bestPharmacyId, {
                pharmacyName: bestPharmacyName,
                medicines: itemsList,
                subtotal: parseFloat(subtotal.toFixed(2)),
                distance: bestPharmacyDistance,
            });
        }
        // 4. Build database entry split payload
        const splits = [];
        let totalAmount = 0;
        selectedSplitsMap.forEach((val, key) => {
            splits.push({
                pharmacyId: new mongoose_1.Types.ObjectId(key),
                pharmacyName: val.pharmacyName,
                medicines: val.medicines,
                subtotal: val.subtotal,
            });
            totalAmount += val.subtotal;
        });
        const fulfillment = new fulfillment_model_1.Fulfillment({
            prescriptionId,
            patientId,
            originalMedicines: medicinesList,
            unavailableMedicines,
            splits,
            totalAmount: parseFloat(totalAmount.toFixed(2)),
            status: "pending",
        });
        return await fulfillment.save();
    }
    /**
     * Directly plans fulfillment using provided input inventories.
     */
    static async planFulfillment(prescription, pharmacies) {
        if (!prescription || !Array.isArray(prescription) || prescription.length === 0) {
            throw new Error("Prescription medicine list cannot be empty");
        }
        if (!pharmacies || !Array.isArray(pharmacies)) {
            throw new Error("Pharmacies list must be a valid array");
        }
        const uncovered = new Set(prescription.map(m => m.trim()));
        const planMap = new Map();
        const getPharmacyKey = (p) => `${p.name} - ${p.address}`;
        while (uncovered.size > 0) {
            let bestPharmacy = null;
            let bestCoverage = [];
            let bestDistance = Infinity;
            let bestCost = Infinity;
            for (const pharmacy of pharmacies) {
                const coverage = [];
                let totalCostForMatched = 0;
                for (const uncMed of uncovered) {
                    const matchedItem = pharmacy.inventory?.find((inv) => inv.name && inv.name.trim().toLowerCase() === uncMed.toLowerCase() && inv.stock > 0);
                    if (matchedItem) {
                        coverage.push(uncMed);
                        totalCostForMatched += matchedItem.price;
                    }
                }
                if (coverage.length === 0)
                    continue;
                let distNum = 0;
                if (typeof pharmacy.distance === "number") {
                    distNum = pharmacy.distance;
                }
                else if (typeof pharmacy.distance === "string") {
                    distNum = parseFloat(pharmacy.distance) || 0;
                }
                if (bestPharmacy === null) {
                    bestPharmacy = pharmacy;
                    bestCoverage = coverage;
                    bestDistance = distNum;
                    bestCost = totalCostForMatched;
                }
                else {
                    const isBetterCoverage = coverage.length > bestCoverage.length;
                    const isSameCoverageBetterDistance = coverage.length === bestCoverage.length && distNum < bestDistance;
                    const isSameCoverageSameDistanceBetterCost = coverage.length === bestCoverage.length && distNum === bestDistance && totalCostForMatched < bestCost;
                    if (isBetterCoverage || isSameCoverageBetterDistance || isSameCoverageSameDistanceBetterCost) {
                        bestPharmacy = pharmacy;
                        bestCoverage = coverage;
                        bestDistance = distNum;
                        bestCost = totalCostForMatched;
                    }
                }
            }
            if (!bestPharmacy || bestCoverage.length === 0) {
                break;
            }
            const key = getPharmacyKey(bestPharmacy);
            let existing = planMap.get(key);
            if (!existing) {
                const formattedDistance = typeof bestPharmacy.distance === "number"
                    ? `${bestPharmacy.distance} km`
                    : bestPharmacy.distance.toLowerCase().includes("km")
                        ? bestPharmacy.distance
                        : `${bestPharmacy.distance} km`;
                existing = {
                    pharmacy: bestPharmacy.name,
                    address: bestPharmacy.address,
                    medicines: [],
                    distance: formattedDistance,
                    cost: 0
                };
                planMap.set(key, existing);
            }
            for (const med of bestCoverage) {
                existing.medicines.push(med);
                const matchedItem = bestPharmacy.inventory.find((inv) => inv.name && inv.name.trim().toLowerCase() === med.toLowerCase());
                existing.cost += matchedItem.price;
                uncovered.delete(med);
            }
        }
        const planList = Array.from(planMap.values()).map(p => ({
            pharmacy: p.pharmacy,
            address: p.address,
            medicines: p.medicines,
            distance: p.distance,
            estimated_cost: `₹${p.cost}`
        }));
        const unavailableMedicines = Array.from(uncovered);
        const totalMedicinesFulfilled = prescription.length - unavailableMedicines.length;
        return {
            plan: planList,
            summary: {
                total_shops: planList.length,
                total_medicines_fulfilled: totalMedicinesFulfilled,
                unavailable_medicines: unavailableMedicines
            },
            checkout_flow: "multi-shop-order-ready"
        };
    }
}
exports.FulfillmentService = FulfillmentService;
