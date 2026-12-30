import { eq } from "drizzle-orm";
import { Suspense } from "react";
import { TaskApp } from "@/components/tasks/task-app";
import { TasksSkeleton } from "@/components/tasks/tasks-skeleton";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireUserId } from "@/lib/session";

export default function TasksPage() {
  return (
    <Suspense fallback={<TasksSkeleton />}>
      <Tasks />
    </Suspense>
  );
}

async function Tasks() {
  const userId = await requireUserId();
  const rows = await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, userId))
    .orderBy(tasks.createdAt);

  return (
    <TaskApp
      key={userId}
      tasks={rows.map((row) => ({
        id: row.id,
        title: row.title,
        notes: row.notes,
        dueDate: row.dueDate,
        priority: row.priority,
        completed: row.completedAt !== null,
      }))}
    />
  );
}
