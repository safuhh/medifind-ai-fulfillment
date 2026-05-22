import mongoose from "mongoose";
import dotenv from "dotenv";

// Load env variables immediately
dotenv.config();

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27019/medifind_ai_fulfillment_db";
const mainMongoURI = process.env.MAIN_MONGO_URI || "mongodb+srv://safuhh:safvanmkd123@cluster0.ld2eeg1.mongodb.net/single";

// Initialize secondary connection immediately so models can bind to it at module load time
export const mainConnection = mongoose.createConnection(mainMongoURI);

export const connectDB = async (): Promise<void> => {
  try {
    // Establish default connection for the local microservice database
    await mongoose.connect(mongoURI);
    console.log(`📡 [Fulfillment Database] Connected to local fulfillment DB`);

    // Await main database connection state
    await new Promise<void>((resolve, reject) => {
      if (mainConnection.readyState === 1) {
        console.log(`📡 [Main Database] Already connected to main DB`);
        return resolve();
      }
      mainConnection.once("connected", () => {
        console.log(`📡 [Main Database] Connected successfully to main DB`);
        resolve();
      });
      mainConnection.once("error", (err) => {
        console.error(`❌ [Main Database] Connection Error:`, err);
        reject(err);
      });
    });
  } catch (error) {
    console.error(`❌ [Database] Connection Error:`, error);
    process.exit(1);
  }
};


