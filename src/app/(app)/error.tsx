"use client";

import { Button } from "@/components/ui/button";

export default function AppError() {
  return (
    <div className="grid justify-items-start gap-4 py-12">
      <div>
        <h1 className="text-lg font-semibold">This page couldn&apos;t load</h1>
        <p className="text-sm text-muted-foreground">
          Your tasks are safe. Check your connection, then try again.
        </p>
      </div>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
