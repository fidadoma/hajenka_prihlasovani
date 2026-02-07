import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const session = req.auth;
  const path = req.nextUrl.pathname;

  // Check if user is authenticated
  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Admin only routes
  if (path.startsWith("/admin") && session.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Teacher routes
  if (path.startsWith("/teacher") && !["TEACHER", "ADMIN"].includes(session.user.role)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/teacher/:path*",
    "/parent/:path*",
  ],
};