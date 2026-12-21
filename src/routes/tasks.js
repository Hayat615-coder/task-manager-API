import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { checkTask } from "../validators/task.js";
import { listTasks, taskWithComputedFields } from "../lib/tasks.js";
import { requireKey } from "../middleware/requireKey.js";

const router = Router();

router.param("taskId", (req, res, next, id) => {
  const taskId = Number(id);
  if (!Number.isInteger(taskId)) {
    throw new HttpError(404, "Task not found");
  }

  const task = db.tasks.find((item) => item.id === taskId);
  if (!task) {
    throw new HttpError(404, "Task not found");
  }

  req.task = task;
  next();
});

router.get("/", (req, res) => {
  res.json(listTasks(db.tasks, req.query));
});

router.get("/:taskId", (req, res) => {
  res.json(taskWithComputedFields(req.task));
});

router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  async (req, res) => {
    const allowedFields = ["title", "priority", "dueDate", "tags", "status"];
    const hasChange = allowedFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field),
    );
    if (!hasChange) {
      throw new HttpError(400, "Validation failed", [
        { field: "body", message: "send at least one field to change" },
      ]);
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
      req.task.title = req.body.title.trim();
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "priority")) {
      req.task.priority = req.body.priority;
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "dueDate")) {
      req.task.dueDate = req.body.dueDate;
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "tags")) {
      const tags = [];
      for (const tag of req.body.tags) {
        const cleaned = tag.trim().toLowerCase();
        if (cleaned && !tags.includes(cleaned)) {
          tags.push(cleaned);
        }
      }
      req.task.tags = tags;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "status")) {
      const from = req.task.status;
      const to = req.body.status;
      const allowed = {
        open: ["open", "in_progress"],
        in_progress: ["in_progress", "done", "open"],
        done: ["done", "in_progress"],
      };
      if (!allowed[from].includes(to)) {
        throw new HttpError(409, `Cannot move a task from ${from} to ${to}`);
      }

      if (to !== from) {
        req.task.status = to;
        req.task.completedAt =
          to === "done" ? new Date().toISOString() : null;
      }
    }

    req.task.updatedAt = new Date().toISOString();
    await save();
    res.json(taskWithComputedFields(req.task));
  },
);

router.delete("/:taskId", requireKey, async (req, res) => {
  db.tasks = db.tasks.filter((task) => task.id !== req.task.id);
  await save();
  res.status(204).send();
});

export default router;
