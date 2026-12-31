
import { NextResponse } from "next/server";
import { verifySession } from "./lib/auth";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("session")?.value;

  // Redirect unauthenticated users to login.
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const session = await verifySession(token);

  // Reject invalid or expired sessions.
  if (!session?.userId || !session?.role) {
    const response = NextResponse.redirect(
      new URL("/login", request.url)
    );

    response.cookies.delete("session");
    return response;
  }

  // Define the correct dashboard for each role.
  const roleDashboard = {
    STUDENT: "/student",
    OWNER: "/owner",
    ADMIN: "/admin",
  };

  const correctDashboard = roleDashboard[session.role];

  if (!correctDashboard) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Prevent users from accessing another role's dashboard.
  const allowedDashboard = pathname.startsWith(correctDashboard);

  if (!allowedDashboard) {
    return NextResponse.redirect(
      new URL(correctDashboard, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/owner/:path*", "/admin/:path*"],
};
