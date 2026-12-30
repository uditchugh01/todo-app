"use client";

import { PlusIcon, SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  useEffect,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import {
  createTask,
  deleteTask,
  setTaskCompleted,
  updateTask,
  type ActionResult,
} from "@/actions/tasks";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  addDays,
  compareTasks,
  inView,
  views,
  type Task,
  type TaskInput,
  type View,
} from "@/lib/tasks";
import { TaskDialog } from "./task-dialog";
import { TaskItem } from "./task-item";
import { TasksSkeleton } from "./tasks-skeleton";
import { useToday } from "./use-today";

const viewText: Record<View, { label: string; empty: string }> = {
  today: { label: "Today", empty: "Nothing due today. Add a task above." },
  upcoming: { label: "Upcoming", empty: "Nothing scheduled after today." },
  all: { label: "All", empty: "No tasks yet. Add your first one above." },
  completed: { label: "Completed", empty: "Tasks you finish will show up here." },
};

type Change =
  | { type: "toggle"; id: string; completed: boolean }
  | { type: "delete"; id: string };

function applyChange(tasks: Task[], change: Change) {
  return change.type === "delete"
    ? tasks.filter((task) => task.id !== change.id)
    : tasks.map((task) =>
        task.id === change.id ? { ...task, completed: change.completed } : task,
      );
}

/** Turns a dropped connection into an ordinary error message. */
async function attempt(action: Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await action;
  } catch {
    return { error: "Couldn't save. Check your connection and try again." };
  }
}

export function TaskApp({ tasks: savedTasks }: { tasks: Task[] }) {
  const router = useRouter();
  const today = useToday();
  const viewParam = useSearchParams().get("view") as View;
  const view = views.includes(viewParam) ? viewParam : "today";

  const [tasks, change] = useOptimistic(savedTasks, applyChange);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [dialog, setDialog] = useState<"add" | Task>();
  const [deleting, setDeleting] = useState<Task>();
  const titleInput = useRef<HTMLInputElement>(null);

  // Pick up changes made on another device when you come back to this tab.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  if (!today) return <TasksSkeleton />;

  const query = search.trim().toLowerCase();
  const visible = tasks
    .filter(
      (task) =>
        inView(task, view, today) &&
        `${task.title}\n${task.notes}`.toLowerCase().includes(query),
    )
    .sort(compareTasks);

  // New tasks get a date that keeps them in the view you're looking at.
  const newTask: TaskInput = {
    title,
    notes: "",
    dueDate:
      view === "today" ? today : view === "upcoming" ? addDays(today, 1) : null,
    priority: "medium",
  };

  async function add(input: TaskInput) {
    const result = await attempt(createTask(input));
    if (!result.error) {
      setTitle("");
      toast.success("Task added");
    }
    return result;
  }

  function changeNow(next: Change, action: () => Promise<ActionResult>) {
    startTransition(async () => {
      change(next);
      const { error } = await attempt(action());
      if (error) toast.error(error);
    });
  }

  return (
    <div className="grid gap-6 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-10">
      <nav
        aria-label="Task views"
        className="-mx-1 flex gap-1 overflow-x-auto p-1 md:flex-col md:overflow-visible"
      >
        {views.map((item) => {
          const count =
            item === "completed"
              ? 0
              : tasks.filter((task) => !task.completed && inView(task, item, today))
                  .length;
          return (
            <Button
              key={item}
              variant={item === view ? "secondary" : "ghost"}
              className="h-9 px-3 md:justify-between"
              aria-current={item === view ? "page" : undefined}
              onClick={() => window.history.pushState(null, "", `/?view=${item}`)}
            >
              {viewText[item].label}
              {count > 0 && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {count}
                </span>
              )}
            </Button>
          );
        })}
      </nav>

      <section className="grid min-w-0 content-start gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            {viewText[view].label}
          </h1>
          <div className="relative w-full sm:w-56">
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              className="h-9 pl-8"
              placeholder="Search this view"
              aria-label="Search this view"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {view !== "completed" && (
          <form
            className="flex gap-2"
            onSubmit={async (event) => {
              event.preventDefault();
              if (adding) return;
              if (!title.trim()) {
                titleInput.current?.focus();
                return;
              }
              setAdding(true);
              const { error } = await add(newTask);
              setAdding(false);
              if (error) toast.error(error);
              titleInput.current?.focus();
            }}
          >
            <Input
              ref={titleInput}
              className="h-11 flex-1"
              placeholder="Add a task"
              aria-label="Task title"
              value={title}
              maxLength={200}
              readOnly={adding}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              className="size-11"
              aria-label="Add with details"
              title="Add with details"
              onClick={() => setDialog("add")}
            >
              <SlidersHorizontalIcon />
            </Button>
            <Button type="submit" className="h-11 px-4" disabled={adding}>
              <PlusIcon /> Add
            </Button>
          </form>
        )}

        {visible.length > 0 ? (
          <ul className="divide-y">
            {visible.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                today={today}
                onToggle={(completed) =>
                  changeNow({ type: "toggle", id: task.id, completed }, () =>
                    setTaskCompleted(task.id, completed),
                  )
                }
                onEdit={() => setDialog(task)}
                onDelete={() => setDeleting(task)}
              />
            ))}
          </ul>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {query ? `No matches for “${search.trim()}”.` : viewText[view].empty}
          </p>
        )}
      </section>

      {dialog && (
        <TaskDialog
          mode={dialog === "add" ? "add" : "edit"}
          initial={dialog === "add" ? newTask : dialog}
          onSave={(input) =>
            dialog === "add" ? add(input) : attempt(updateTask(dialog.id, input))
          }
          onClose={() => setDialog(undefined)}
        />
      )}

      <AlertDialog
        open={deleting !== undefined}
        onOpenChange={(open) => !open && setDeleting(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              “{deleting?.title}” will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep task</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!deleting) return;
                const { id } = deleting;
                changeNow({ type: "delete", id }, () => deleteTask(id));
              }}
            >
              Delete task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
