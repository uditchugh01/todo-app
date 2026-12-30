import { clerkMiddleware } from "@clerk/nextjs/server";

// Redirects signed-out visitors early. The page and every server action
// also check the user themselves.
export default clerkMiddleware(async (auth, request) => {
  if (request.nextUrl.pathname === "/") {
    const { userId, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn();
  }
});

export const config = {
  matcher: [
    // Everything except Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
