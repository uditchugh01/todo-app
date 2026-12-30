import {
  date,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const taskPriority = pgEnum("task_priority", ["low", "medium", "high"]);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // The Clerk user ID. Accounts themselves live in Clerk.
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    notes: text("notes").notNull().default(""),
    // A calendar date with no time zone, always "YYYY-MM-DD".
    dueDate: date("due_date", { mode: "string" }),
    priority: taskPriority("priority").notNull().default("medium"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("tasks_user_id_idx").on(table.userId)],
);
