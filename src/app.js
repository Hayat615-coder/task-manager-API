import express from "express";
import { logger } from "./middleware/logger.js";
import { requestId } from "./middleware/requestId.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { HttpError } from "./errors.js";
import projectsRouter from "./routes/projects.js";
import tasksRouter from "./routes/tasks.js";
import statsRouter from "./routes/stats.js";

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

app.get("/boom", (req, res, next) => {
  next(new HttpError(500, "Intentional boom"));
});

app.use("/projects", projectsRouter);
app.use("/tasks", tasksRouter);
app.use("/stats", statsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
