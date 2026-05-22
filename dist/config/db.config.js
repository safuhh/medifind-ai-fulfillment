"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = exports.mainConnection = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load env variables immediately
dotenv_1.default.config();
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27019/medifind_ai_fulfillment_db";
const mainMongoURI = process.env.MAIN_MONGO_URI || "mongodb+srv://safuhh:safvanmkd123@cluster0.ld2eeg1.mongodb.net/single";
// Initialize secondary connection immediately so models can bind to it at module load time
exports.mainConnection = mongoose_1.default.createConnection(mainMongoURI);
const connectDB = async () => {
    try {
        // Establish default connection for the local microservice database
        await mongoose_1.default.connect(mongoURI);
        console.log(`📡 [Fulfillment Database] Connected to local fulfillment DB`);
        // Await main database connection state
        await new Promise((resolve, reject) => {
            if (exports.mainConnection.readyState === 1) {
                console.log(`📡 [Main Database] Already connected to main DB`);
                return resolve();
            }
            exports.mainConnection.once("connected", () => {
                console.log(`📡 [Main Database] Connected successfully to main DB`);
                resolve();
            });
            exports.mainConnection.once("error", (err) => {
                console.error(`❌ [Main Database] Connection Error:`, err);
                reject(err);
            });
        });
    }
    catch (error) {
        console.error(`❌ [Database] Connection Error:`, error);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
