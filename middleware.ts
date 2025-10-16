// middleware.ts

export { default } from "next-auth/middleware";

export const config = {
  // The matcher specifies which routes the middleware should run on.
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (for login, register, session requests)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - / (the homepage, which we'll leave public)
     * - /login
     * - /register
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|login|register|$).*)",
  ],
};