import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ThemeMenu } from "@/components/theme-menu";
import { Skeleton } from "@/components/ui/skeleton";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-4 sm:px-6">
      <header className="flex h-16 items-center justify-between">
        <Link href="/" aria-label="Todo home" className="rounded-lg">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeMenu />
          <Suspense fallback={<Skeleton className="size-7 rounded-full" />}>
            <UserButton fallback={<Skeleton className="size-7 rounded-full" />} />
          </Suspense>
        </div>
      </header>
      <main className="flex-1 py-4 sm:py-8">{children}</main>
    </div>
  );
}
