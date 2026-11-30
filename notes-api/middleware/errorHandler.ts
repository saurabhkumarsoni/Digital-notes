import type { ErrorRequestHandler } from "express";
import ServiceError from "../services/serviceError.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ServiceError) {
    res.status(error.statusCode).json(error.responseBody);
    return;
  }

  const requestedStatus = error?.statusCode ?? error?.status;
  const status = Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus <= 599
    ? requestedStatus
    : 500;
  const isDevelopment = process.env.NODE_ENV === "development";

  res.status(status).json({
    message: status === 500 && !isDevelopment
      ? "Internal Server Error"
      : error?.message || "Internal Server Error",
    status,
    ...(isDevelopment && error?.stack ? { stack: error.stack } : {}),
  });
};


