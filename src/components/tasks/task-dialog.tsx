"use client";

import { useState } from "react";
import type { ActionResult } from "@/actions/tasks";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { TaskInput } from "@/lib/tasks";

/** Add or edit a task. Mount it to open it. */
export function TaskDialog({
  mode,
  initial,
  onSave,
  onClose,
}: {
  mode: "add" | "edit";
  initial: TaskInput;
  onSave: (input: TaskInput) => Promise<ActionResult>;
  onClose: () => void;
}) {
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "add" ? "Add task" : "Edit task"}</DialogTitle>
          <DialogDescription>Only the title is required.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setPending(true);
            setError(undefined);
            const result = await onSave({
              title: String(data.get("title")),
              notes: String(data.get("notes")),
              dueDate: String(data.get("dueDate")) || null,
              priority: data.get("priority") as TaskInput["priority"],
            });
            setPending(false);
            if (result.error) setError(result.error);
            else onClose();
          }}
        >
          <Field
            label="Title"
            name="title"
            defaultValue={initial.title}
            maxLength={200}
            autoComplete="off"
            required
          />
          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={initial.notes}
              maxLength={2000}
              className="max-h-48"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Due date"
              name="dueDate"
              type="date"
              defaultValue={initial.dueDate ?? ""}
              max="9999-12-31"
            />
            <div className="grid content-start gap-2">
              <Label htmlFor="priority">Priority</Label>
              <Select name="priority" defaultValue={initial.priority}>
                <SelectTrigger id="priority" className="w-full data-[size=default]:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : mode === "add" ? "Add task" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
