"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { getUserId } from "@/lib/session";
import { taskInput, type TaskInput } from "@/lib/tasks";

export type ActionResult = { error?: string };

const taskId = z.uuid();
const LOGGED_OUT = { error: "Your session has ended. Please sign in again." };
const NOT_FOUND = { error: "That task no longer exists." };

/** Every query must use this, so users can only touch their own tasks. */
const ownTask = (id: string, userId: string) =>
  and(eq(tasks.id, id), eq(tasks.userId, userId));

export async function createTask(input: TaskInput): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return LOGGED_OUT;
  const parsed = taskInput.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await db.insert(tasks).values({ ...parsed.data, userId });
  refresh();
  return {};
}

export async function updateTask(
  id: string,
  input: TaskInput,
): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return LOGGED_OUT;
  if (!taskId.safeParse(id).success) return NOT_FOUND;
  const parsed = taskInput.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const updated = await db
    .update(tasks)
    .set(parsed.data)
    .where(ownTask(id, userId))
    .returning({ id: tasks.id });
  refresh();
  return updated.length ? {} : NOT_FOUND;
}

export async function setTaskCompleted(
  id: string,
  completed: boolean,
): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return LOGGED_OUT;
  if (!taskId.safeParse(id).success) return NOT_FOUND;

  const updated = await db
    .update(tasks)
    .set({ completedAt: completed === true ? new Date() : null })
    .where(ownTask(id, userId))
    .returning({ id: tasks.id });
  refresh();
  return updated.length ? {} : NOT_FOUND;
}

export async function deleteTask(id: string): Promise<ActionResult> {
  const userId = await getUserId();
  if (!userId) return LOGGED_OUT;
  if (!taskId.safeParse(id).success) return NOT_FOUND;

  const deleted = await db
    .delete(tasks)
    .where(ownTask(id, userId))
    .returning({ id: tasks.id });
  refresh();
  return deleted.length ? {} : NOT_FOUND;
}
