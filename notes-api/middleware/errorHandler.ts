import type { ErrorRequestHandler } from "express";
import ServiceError from "@/services/serviceError";
import logger from "@/utils/logger";

type ErrorShape = Error & {
  status?: number;
  statusCode?: number;
  code?: string | number;
  type?: string;
  keyValue?: Record<string, unknown>;
  errors?: Record<string, { message?: string }>;
  path?: string;
  name?: string;
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const err = error as ErrorShape;
  const requestId = res.locals.requestId as string | undefined;
  const isDevelopment = process.env.NODE_ENV === "development";
  let status = 500;
  let code = "INTERNAL_SERVER_ERROR";
  let message = "An unexpected error occurred. Please try again.";
  let details: unknown;

  if (error instanceof ServiceError) {
    status = error.statusCode;
    code = "REQUEST_FAILED";
    message = error.message;
    details = error.responseBody;
  } else if (err?.name === "ValidationError" && err.errors) {
    status = 400;
    code = "VALIDATION_ERROR";
    message = "Some submitted values are invalid.";
    details = Object.entries(err.errors).map(([field, item]) => ({ field, message: item.message }));
  } else if (err?.name === "CastError") {
    status = 400;
    code = "INVALID_IDENTIFIER";
    message = "The requested resource identifier is invalid.";
  } else if (err?.code === 11000) {
    status = 409;
    code = "DUPLICATE_RESOURCE";
    message = "A record with that value already exists.";
    details = { fields: Object.keys(err.keyValue ?? {}) };
  } else if (err?.name === "TokenExpiredError" || err?.name === "JsonWebTokenError") {
    status = 401;
    code = "INVALID_TOKEN";
    message = "Your session is invalid or has expired. Please sign in again.";
  } else if (err?.name === "MulterError") {
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    code = err.code === "LIMIT_FILE_SIZE" ? "FILE_TOO_LARGE" : "UPLOAD_FAILED";
    message = err.code === "LIMIT_FILE_SIZE" ? "The uploaded file is too large." : "The file could not be uploaded.";
  } else if (err?.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID_JSON";
    message = "The request body contains invalid JSON.";
  } else if (err?.type === "entity.too.large") {
    status = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "The request is too large.";
  } else if (err?.status === 403 || err?.code === "CORS_ORIGIN_DENIED") {
    status = 403;
    code = "ORIGIN_NOT_ALLOWED";
    message = "This website is not allowed to access the API.";
  } else if (/^(MongoServerSelectionError|MongoNetworkError|MongoNetworkTimeoutError|MongooseServerSelectionError)$/.test(err?.name ?? "")) {
    status = 503;
    code = "DATABASE_UNAVAILABLE";
    message = "The service is temporarily unavailable. Please try again shortly.";
  } else {
    const requestedStatus = err?.statusCode ?? err?.status;
    if (Number.isInteger(requestedStatus) && requestedStatus! >= 400 && requestedStatus! <= 599) {
      status = requestedStatus!;
      code = status === 429 ? "RATE_LIMITED" : "REQUEST_FAILED";
      message = status < 500 ? err.message || "The request could not be completed." : message;
    }
  }

  if (status >= 500) {
    logger.error("API request failed", { requestId, name: err?.name, message: err?.message, stack: err?.stack });
  } else {
    logger.warn("API request rejected", { requestId, status, code, message });
  }

  const body: Record<string, unknown> = {
    message,
    status,
    code,
    ...(requestId ? { requestId } : {}),
    ...(details !== undefined ? { details } : {}),
    ...(isDevelopment && err?.stack ? { stack: err.stack } : {}),
  };
  if (error instanceof ServiceError && details && typeof details === "object") {
    Object.assign(body, details);
    body.message = message;
    body.status = status;
    body.code = code;
    if (requestId) body.requestId = requestId;
  }

  res.status(status).json(body);
};


