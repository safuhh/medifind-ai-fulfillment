import app from "./app";
import { connectDB } from "./config/db.config";

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  // 1. Establish database connection
  await connectDB();

  // 2. Start listening for incoming requests
  const server = app.listen(PORT, () => {
    console.log(`🚀 [Fulfillment Service] Server listening on port ${PORT}`);
  });

  server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE") {
      console.error(`❌ Port ${PORT} is already in use.`);
      console.error("Please stop the process using port 5001, then restart backend.");
      process.exit(1);
    }
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  });
};

startServer();
