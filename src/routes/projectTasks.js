import { Router } from "express";
import { db, save } from "../db.js";
import { validate } from "../middleware/validate.js";
import { checkTask } from "../validators/task.js";
import { listTasks, taskWithComputedFields } from "../lib/tasks.js";

const router = Router({ mergeParams: true });

router.get("/", (req, res) => {
  const tasks = db.tasks.filter((task) => task.projectId === req.project.id);
  res.json(listTasks(tasks, req.query));
});

router.post("/", validate(checkTask), async (req, res) => {
  const now = new Date().toISOString();
  const tags = [];
  for (const tag of req.body.tags ?? []) {
    const cleaned = tag.trim().toLowerCase();
    if (cleaned && !tags.includes(cleaned)) {
      tags.push(cleaned);
    }
  }

  const task = {
    id: db.nextTaskId++,
    projectId: req.project.id,
    title: req.body.title.trim(),
    status: "open",
    priority: req.body.priority ?? "medium",
    dueDate: req.body.dueDate ?? null,
    tags,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
  db.tasks.push(task);
  await save();

  res.location(`/tasks/${task.id}`).status(201).json(taskWithComputedFields(task));
});

export default router;
