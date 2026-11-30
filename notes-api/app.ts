import "dotenv/config";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import { join } from "node:path";
import { swaggerDocs } from "./config/swagger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN ?? "http://localhost:4200")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());

app.use("/api-docs", swaggerDocs.serve, swaggerDocs.setup);
app.use("/uploads/profiles", express.static(join(process.cwd(), "uploads", "profiles")));

app.use("/api/users", authRoutes);
app.use("/api/notes", noteRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
