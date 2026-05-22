"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const db_config_1 = require("./config/db.config");
const PORT = process.env.PORT || 5001;
const startServer = async () => {
    // 1. Establish database connection
    await (0, db_config_1.connectDB)();
    // 2. Start listening for incoming requests
    app_1.default.listen(PORT, () => {
        console.log(`🚀 [Fulfillment Service] Server listening on port ${PORT}`);
    });
};
startServer();
