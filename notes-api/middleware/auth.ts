import type { RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "@/models/userModel";

export const protect: RequestHandler = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) {
    sendUnauthorized(res, "Missing or malformed Authorization header. Please log in.");
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: "Authentication is not configured" });
    return;
  }

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    sendUnauthorized(res, "Invalid or expired token. Please log in again.");
    return;
  }

  if (typeof payload === "string" || !mongoose.isValidObjectId(payload.id)) {
    sendUnauthorized(res, "Invalid token payload");
    return;
  }

  const user = await User.findById(payload.id);
  if (!user) {
    sendUnauthorized(res, "User not found. Token may be invalid or expired.");
    return;
  }

  req.user = user;
  next();
};

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (req.user.role !== "admin") {
    res.status(403).json({ message: "Admin access required" });
    return;
  }
  next();
};

function sendUnauthorized(res: Response, reason: string): void {
  res.status(401).json({ message: `Unauthorized: ${reason}` });
}
