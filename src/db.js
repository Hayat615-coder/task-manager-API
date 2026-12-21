import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export const db = {
  nextProjectId: 1,
  nextTaskId: 1,
  projects: [],
  tasks: [],
};

export async function load() {
  const file = process.env.DATA_FILE || "data/db.json";
  try {
    const saved = JSON.parse(await readFile(file, "utf8"));
    db.nextProjectId = saved.nextProjectId ?? 1;
    db.nextTaskId = saved.nextTaskId ?? 1;
    db.projects = saved.projects ?? [];
    db.tasks = saved.tasks ?? [];
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

export async function save() {
  const file = process.env.DATA_FILE || "data/db.json";
  await mkdir(path.dirname(file), { recursive: true });
  const tempFile = `${file}.tmp`;
  await writeFile(tempFile, JSON.stringify(db, null, 2), "utf8");
  await rename(tempFile, file);
}
