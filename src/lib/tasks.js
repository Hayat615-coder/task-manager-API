import { HttpError } from "../errors.js";

export function taskWithComputedFields(task) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...task,
    overdue:
      task.dueDate !== null &&
      task.dueDate < today &&
      task.status !== "done",
  };
}

export function listTasks(tasks, query) {
  const problems = [];
  const allowedStatus = ["open", "in_progress", "done"];
  const allowedPriority = ["low", "medium", "high"];

  if (query.status !== undefined && !allowedStatus.includes(query.status)) {
    problems.push({
      field: "status",
      message: "status must be open, in_progress or done",
    });
  }
  if (query.priority !== undefined && !allowedPriority.includes(query.priority)) {
    problems.push({
      field: "priority",
      message: "priority must be low, medium or high",
    });
  }
  if (query.overdue !== undefined && query.overdue !== "true") {
    problems.push({
      field: "overdue",
      message: "overdue must be true",
    });
  }

  const page = query.page === undefined ? 1 : Number(query.page);
  if (!Number.isInteger(page) || page < 1) {
    problems.push({
      field: "page",
      message: "page must be a whole number of 1 or more",
    });
  }

  const limit = query.limit === undefined ? 10 : Number(query.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    problems.push({
      field: "limit",
      message: "limit must be a whole number from 1 to 50",
    });
  }

  const sortValue = query.sort ?? "createdAt";
  const descending = sortValue.startsWith("-");
  const sortField = descending ? sortValue.slice(1) : sortValue;
  if (!["createdAt", "dueDate", "priority"].includes(sortField)) {
    problems.push({
      field: "sort",
      message: "sort must be createdAt, dueDate or priority",
    });
  }

  if (query.tag !== undefined && typeof query.tag !== "string") {
    problems.push({
      field: "tag",
      message: "tag must be a string",
    });
  }
  if (query.q !== undefined && typeof query.q !== "string") {
    problems.push({
      field: "q",
      message: "q must be a string",
    });
  }

  if (problems.length > 0) {
    throw new HttpError(400, "Validation failed", problems);
  }

  let filtered = tasks.filter((task) => {
    if (query.status !== undefined && task.status !== query.status) return false;
    if (query.priority !== undefined && task.priority !== query.priority) return false;
    if (
      query.tag !== undefined &&
      !task.tags.includes(String(query.tag).toLowerCase())
    ) {
      return false;
    }
    if (
      query.q !== undefined &&
      !task.title.toLowerCase().includes(query.q.toLowerCase())
    ) {
      return false;
    }
    if (
      query.overdue === "true" &&
      taskWithComputedFields(task).overdue !== true
    ) {
      return false;
    }
    return true;
  });

  const priorityRank = { low: 1, medium: 2, high: 3 };
  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;

    if (sortField === "priority") {
      comparison = priorityRank[a.priority] - priorityRank[b.priority];
    } else if (sortField === "dueDate") {
      if (a.dueDate === null && b.dueDate !== null) return 1;
      if (a.dueDate !== null && b.dueDate === null) return -1;
      if (a.dueDate !== null && b.dueDate !== null) {
        comparison = a.dueDate.localeCompare(b.dueDate);
      }
    } else {
      comparison = a.createdAt.localeCompare(b.createdAt);
    }

    if (comparison === 0) return a.id - b.id;
    return descending ? -comparison : comparison;
  });

  const total = sorted.length;
  const totalPages = Math.ceil(total / limit);
  const data = sorted
    .slice((page - 1) * limit, page * limit)
    .map(taskWithComputedFields);

  return {
    data,
    meta: { page, limit, total, totalPages },
  };
}
