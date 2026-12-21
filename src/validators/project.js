export function checkProject(body, options = {}) {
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

  if (!partial || Object.prototype.hasOwnProperty.call(value, "name")) {
    if (value.name === undefined || value.name === null) {
      problems.push({
        field: "name",
        message: "name is required",
      });
    } else if (typeof value.name !== "string") {
      problems.push({
        field: "name",
        message: "name must be a string",
      });
    } else if (value.name.trim().length < 2 || value.name.trim().length > 50) {
      problems.push({
        field: "name",
        message: "name must be 2 to 50 characters",
      });
    }
  }

  return problems;
}
