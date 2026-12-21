import express from "express";
import { logger } from "./middleware/logger.js";
import { requestId } from "./middleware/requestId.js";

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: Math.round(process.uptime()),
  });
});

export default app;
