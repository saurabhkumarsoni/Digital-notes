import type { RequestHandler } from "express";
import type { z } from "zod";

type RequestPart = "body" | "query" | "params";

export function validateRequest(schema: z.ZodType, part: RequestPart = "body"): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const issues = result.error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      }));

      res.status(400).json({
        message: "Please check the submitted values and try again.",
        status: 400,
        code: "VALIDATION_ERROR",
        errors: issues,
        ...(res.locals.requestId ? { requestId: res.locals.requestId } : {}),
      });
      return;
    }

    if (part === "body") req.body = result.data;
    else res.locals[part === "query" ? "validatedQuery" : "validatedParams"] = result.data;
    next();
  };
}
