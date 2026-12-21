import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { checkProject } from "../validators/project.js";
import projectTasksRouter from "./projectTasks.js";
import { requireKey } from "../middleware/requireKey.js";

const router = Router();

router.param("projectId", (req, res, next, id) => {
  const projectId = Number(id);
  if (!Number.isInteger(projectId)) {
    throw new HttpError(404, "Project not found");
  }

  const project = db.projects.find((item) => item.id === projectId);
  if (!project) {
    throw new HttpError(404, "Project not found");
  }

  req.project = project;
  next();
});

router.use("/:projectId/tasks", projectTasksRouter);

router.get("/", (req, res) => {
  res.json(db.projects);
});

router.post("/", validate(checkProject), async (req, res) => {
  const name = req.body.name.trim();

  const duplicate = db.projects.some(
    (project) => project.name.toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) {
    throw new HttpError(409, "A project with this name already exists");
  }

  const now = new Date().toISOString();
  const project = {
    id: db.nextProjectId++,
    name,
    createdAt: now,
    updatedAt: now,
  };
  db.projects.push(project);
  await save();

  res.location(`/projects/${project.id}`).status(201).json(project);
});

router.get("/:projectId", (req, res) => {
  const taskCounts = { open: 0, in_progress: 0, done: 0 };
  for (const task of db.tasks) {
    if (task.projectId === req.project.id && taskCounts[task.status] !== undefined) {
      taskCounts[task.status]++;
    }
  }

  res.json({ ...req.project, taskCounts });
});

router.patch(
  "/:projectId",
  validate((body) => checkProject(body, { partial: true })),
  async (req, res) => {
    if (!Object.prototype.hasOwnProperty.call(req.body, "name")) {
      throw new HttpError(400, "Validation failed", [
        { field: "body", message: "send at least one field to change" },
      ]);
    }

    const name = req.body.name.trim();
    const duplicate = db.projects.some(
      (project) =>
        project.id !== req.project.id &&
        project.name.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      throw new HttpError(409, "A project with this name already exists");
    }

    req.project.name = name;
    req.project.updatedAt = new Date().toISOString();
    await save();
    res.json(req.project);
  },
);

router.delete("/:projectId", requireKey, async (req, res) => {
  const projectTasks = db.tasks.filter(
    (task) => task.projectId === req.project.id,
  );

  if (projectTasks.length > 0 && req.query.force !== "true") {
    throw new HttpError(
      409,
      `Project still has ${projectTasks.length} tasks. Add ?force=true to delete them too`,
    );
  }

  db.projects = db.projects.filter((project) => project.id !== req.project.id);
  if (req.query.force === "true") {
    db.tasks = db.tasks.filter((task) => task.projectId !== req.project.id);
  }

  await save();
  res.status(204).send();
});

export default router;
