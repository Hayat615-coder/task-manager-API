import { Router } from "express";
import { db } from "../db.js";
import { taskWithComputedFields } from "../lib/tasks.js";

const router = Router();

router.get("/", (req, res) => {
  const byStatus = { open: 0, in_progress: 0, done: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };
  let overdue = 0;

  for (const task of db.tasks) {
    if (byStatus[task.status] !== undefined) {
      byStatus[task.status]++;
    }
    if (byPriority[task.priority] !== undefined) {
      byPriority[task.priority]++;
    }
    if (taskWithComputedFields(task).overdue) {
      overdue++;
    }
  }

  const completionRate =
    db.tasks.length === 0
      ? 0
      : Math.round((byStatus.done / db.tasks.length) * 100) / 100;

  res.json({
    projects: db.projects.length,
    tasks: db.tasks.length,
    byStatus,
    byPriority,
    overdue,
    completionRate,
  });
});

export default router;
