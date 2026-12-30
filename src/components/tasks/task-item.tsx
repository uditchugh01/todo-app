"use client";

import { CalendarIcon, FlagIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDueDate, type Task } from "@/lib/tasks";
import { cn } from "@/lib/utils";

export function TaskItem({
  task,
  today,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  today: string;
  onToggle: (completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const overdue = !task.completed && task.dueDate !== null && task.dueDate < today;

  return (
    <li className="flex items-start gap-3 py-3">
      <Checkbox
        className="mt-0.5 size-5"
        checked={task.completed}
        onCheckedChange={(checked) => onToggle(checked === true)}
        aria-label={`Completed: ${task.title}`}
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "font-medium break-words",
            task.completed && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </p>
        {task.notes && (
          <p className="line-clamp-2 text-sm break-words whitespace-pre-line text-muted-foreground">
            {task.notes}
          </p>
        )}
        {(task.dueDate || task.priority !== "medium") && (
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {task.dueDate && (
              <span
                className={cn(
                  "flex items-center gap-1",
                  overdue && "font-medium text-destructive",
                )}
              >
                <CalendarIcon className="size-3.5" aria-hidden />
                {overdue && "Overdue: "}
                {formatDueDate(task.dueDate, today)}
              </span>
            )}
            {task.priority !== "medium" && (
              <span
                className={cn(
                  "flex items-center gap-1",
                  task.priority === "high" &&
                    !task.completed &&
                    "font-medium text-amber-700 dark:text-amber-400",
                )}
              >
                <FlagIcon className="size-3.5" aria-hidden />
                {task.priority === "high" ? "High priority" : "Low priority"}
              </span>
            )}
          </p>
        )}
      </div>
      <div className="flex shrink-0">
        <Button
          variant="ghost"
          size="icon-lg"
          className="text-muted-foreground"
          onClick={onEdit}
          aria-label={`Edit ${task.title}`}
        >
          <PencilIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-lg"
          className="text-muted-foreground"
          onClick={onDelete}
          aria-label={`Delete ${task.title}`}
        >
          <Trash2Icon />
        </Button>
      </div>
    </li>
  );
}
