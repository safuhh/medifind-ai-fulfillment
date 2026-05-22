"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const fulfillment_routes_1 = __importDefault(require("./routes/fulfillment.routes"));
const pharmacy_routes_1 = __importDefault(require("./routes/pharmacy.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
// Initialize environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
// Standard middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Basic service status ping
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "up",
        service: "medifind-ai-fulfillment-service",
        timestamp: new Date().toISOString(),
    });
});
// Mount routes
app.use("/api/ai/fulfillment", fulfillment_routes_1.default);
app.use("/api/ai/pharmacy", pharmacy_routes_1.default);
// Global Error Handler
app.use(error_middleware_1.errorHandler);
exports.default = app;
