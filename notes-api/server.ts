import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const port = Number(process.env.PORT ?? 5000);

async function startServer(): Promise<void> {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port number");
  }

  await connectDB();
  app.listen(port, () => {
    console.log(`Server running on port ${port}; Swagger at /api-docs`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
