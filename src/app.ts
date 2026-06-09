import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import fulfillmentRoutes from "./routes/fulfillment.routes";
import pharmacyRoutes from "./routes/pharmacy.routes";
import { errorHandler } from "./middleware/error.middleware";

dotenv.config();

const app: Application = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "https://medifind-client-side.vercel.app",
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: "Too many requests from this IP, please try again after 15 minutes",
  },
});
app.use(limiter);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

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
