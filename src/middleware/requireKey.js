import { HttpError } from "../errors.js";

export function requireKey(req, res, next) {
  if (req.headers["x-api-key"] !== process.env.API_KEY) {
    throw new HttpError(401, "Unauthorized");
  }
  next();
}
