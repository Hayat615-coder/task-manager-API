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
