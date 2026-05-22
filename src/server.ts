import app from "./app";
import { connectDB } from "./config/db.config";

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  // 1. Establish database connection
  await connectDB();

  // 2. Start listening for incoming requests
  app.listen(PORT, () => {
    console.log(`🚀 [Fulfillment Service] Server listening on port ${PORT}`);
  });
};

startServer();
