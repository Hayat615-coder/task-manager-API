import { HttpError } from "../errors.js";

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details !== undefined && { details: err.details }),
      requestId: req.id,
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON in request body",
      requestId: req.id,
    });
  }

  console.error(req.id, err);

  return res.status(500).json({
    error: "Internal server error",
    requestId: req.id,
  });
}
