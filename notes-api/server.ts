import "dotenv/config";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();
const port = Number(process.env.PORT ?? 5000);
const currentDirectory = dirname(fileURLToPath(import.meta.url));
const routeExtension = import.meta.url.endsWith(".ts") ? "ts" : "js";
const allowedOrigins = (process.env.CLIENT_ORIGIN ?? "http://localhost:4200")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const swaggerDocs = swaggerJsDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Notes API",
      version: "1.0.0",
      description: "API for managing user notes with authentication, search, and filters",
    },
    servers: [{ url: process.env.API_URL ?? `http://localhost:${port}` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [join(currentDirectory, "routes", `*.${routeExtension}`)],
});

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));
app.use("/uploads/profiles", express.static(join(process.cwd(), "uploads", "profiles")));
app.use("/api/notes", noteRoutes);
app.use("/api/users", authRoutes);

app.use(notFound);
app.use(errorHandler);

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
  console.error("Failed to start Notes API:", error);
  process.exitCode = 1;
});
