function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

export function checkTask(body, options = {}) {
  const partial = options.partial === true;
  const problems = [];
  const value = body && typeof body === "object" && !Array.isArray(body)
    ? body
    : {};

  if (partial && Object.keys(value).length === 0) {
    problems.push({
      field: "body",
      message: "send at least one field to change",
    });
  }

  if (!partial || Object.prototype.hasOwnProperty.call(value, "title")) {
    if (
      typeof value.title !== "string" ||
      value.title.trim().length < 3 ||
      value.title.trim().length > 100
    ) {
      problems.push({
        field: "title",
        message: "title must be 3 to 100 characters",
      });
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(value, "priority")) {
    if (
      value.priority !== undefined &&
      !["low", "medium", "high"].includes(value.priority)
    ) {
      problems.push({
        field: "priority",
        message: "priority must be low, medium or high",
      });
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(value, "dueDate")) {
    if (
      value.dueDate !== undefined &&
      value.dueDate !== null &&
      !isRealDate(value.dueDate)
    ) {
      problems.push({
        field: "dueDate",
        message: "dueDate must be a real date like 2026-12-31",
      });
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(value, "tags")) {
    if (value.tags !== undefined) {
      if (
        !Array.isArray(value.tags) ||
        value.tags.length > 5 ||
        value.tags.some(
          (tag) =>
            typeof tag !== "string" ||
            tag.trim().length < 1 ||
            tag.trim().length > 20,
        )
      ) {
        problems.push({
          field: "tags",
          message: "tags must be a list of up to 5 words, each 1 to 20 characters",
        });
      }
    }
  }

  if (partial && Object.prototype.hasOwnProperty.call(value, "status")) {
    if (!["open", "in_progress", "done"].includes(value.status)) {
      problems.push({
        field: "status",
        message: "status must be open, in_progress or done",
      });
    }
  }

  return problems;
}