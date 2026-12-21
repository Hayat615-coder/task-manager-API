import { Router } from "express";
import { db } from "../db.js";
import { HttpError } from "../errors.js";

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

router.get("/", (req, res) => {
  res.json(db.projects);
});

router.post("/", (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name) {
    throw new HttpError(400, "Validation failed", [
      { field: "name", message: "name is required" },
    ]);
  }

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

router.patch("/:projectId", (req, res) => {
  if (req.body === undefined || Object.keys(req.body).length === 0) {
    throw new HttpError(400, "Validation failed", [
      { field: "body", message: "send at least one field to change" },
    ]);
  }

  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name) {
    throw new HttpError(400, "Validation failed", [
      { field: "name", message: "name is required" },
    ]);
  }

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
  res.json(req.project);
});

export default router;
