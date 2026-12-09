import type { RequestHandler } from "express";

const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({
    message: "Route not found",
    status: 404,
    code: "ROUTE_NOT_FOUND",
    ...(res.locals.requestId ? { requestId: res.locals.requestId } : {}),
  });
};

export default notFound;
