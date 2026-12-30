import { CheckIcon } from "lucide-react";

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold">
      <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
        <CheckIcon className="size-4" strokeWidth={3} aria-hidden />
      </span>
      Todo
    </span>
  );
}
