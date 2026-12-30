import { z } from "zod";

export const taskInput = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give the task a title.")
    .max(200, "Keep the title under 200 characters."),
  notes: z.string().trim().max(2000, "Keep notes under 2,000 characters."),
  dueDate: z.iso.date("Enter a valid date.").nullable(),
  priority: z.enum(["low", "medium", "high"]),
});

export type TaskInput = z.infer<typeof taskInput>;

export type Task = TaskInput & {
  id: string;
  completed: boolean;
};

export const views = ["today", "upcoming", "all", "completed"] as const;
export type View = (typeof views)[number];

/** Dates are "YYYY-MM-DD" strings, so they compare correctly as text. */
export function inView(task: Task, view: View, today: string) {
  switch (view) {
    case "today":
      return !task.completed && task.dueDate !== null && task.dueDate <= today;
    case "upcoming":
      return !task.completed && task.dueDate !== null && task.dueDate > today;
    case "completed":
      return task.completed;
    case "all":
      return true;
  }
}

const priorityRank = { high: 0, medium: 1, low: 2 };

/** Open tasks first, then earliest due date (undated last), then priority. */
export function compareTasks(a: Task, b: Task) {
  return (
    Number(a.completed) - Number(b.completed) ||
    (a.dueDate ?? "9999-99-99").localeCompare(b.dueDate ?? "9999-99-99") ||
    priorityRank[a.priority] - priorityRank[b.priority]
  );
}

/** The local calendar date as "YYYY-MM-DD". */
export function toDateString(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(day: string, amount: number) {
  const [year, month, date] = day.split("-").map(Number);
  return toDateString(new Date(year, month - 1, date + amount));
}

export function formatDueDate(day: string, today: string) {
  if (day === today) return "Today";
  if (day === addDays(today, 1)) return "Tomorrow";
  if (day === addDays(today, -1)) return "Yesterday";
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}
