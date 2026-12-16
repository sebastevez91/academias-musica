import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Catch-all: todas las rutas /api/auth/* (sign-up, sign-in, sign-out,
// get-session, ...) las resuelve Better Auth.
export const { GET, POST } = toNextJsHandler(auth);
