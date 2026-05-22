import express, { Application, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import fulfillmentRoutes from "./routes/fulfillment.routes";
import pharmacyRoutes from "./routes/pharmacy.routes";
import { errorHandler } from "./middleware/error.middleware";

// Initialize environment variables
dotenv.config();

const app: Application = express();

// Standard middlewares
app.use(cors());
app.use(express.json());

// Basic service status ping
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "up",
    service: "medifind-ai-fulfillment-service",
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
app.use("/api/ai/fulfillment", fulfillmentRoutes);
app.use("/api/ai/pharmacy", pharmacyRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
