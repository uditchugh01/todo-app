import "server-only";
import { auth } from "@clerk/nextjs/server";

/** For server actions: the signed-in user's Clerk ID, or null. */
export async function getUserId() {
  return (await auth()).userId;
}

/** For pages: sends signed-out visitors to the sign-in page. */
export async function requireUserId() {
  const { userId, redirectToSignIn } = await auth();
  return userId ?? redirectToSignIn();
}
