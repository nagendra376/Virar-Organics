import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/database.js";
import { expireReservations } from "./services/reservation-expiry.service.js";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    await expireReservations();

    setInterval(() => {
      expireReservations().catch(console.error);
    }, 60 * 1000);

    setInterval(() => {
      expireReservations().catch(console.error);
    }, 60 * 1000);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Server startup failed:", message);
    process.exit(1);
  }
};

startServer();
