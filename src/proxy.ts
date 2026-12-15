import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const localOpenEnabled = (): boolean => {
  const flag = (process.env.LOCAL_OPEN_PLAYER ?? "").toLowerCase();
  return ["1", "true", "yes", "on"].includes(flag);
};

export function proxy(request: NextRequest) {
  if (localOpenEnabled()) {
    return NextResponse.next();
  }

  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    const { pathname, search } = request.nextUrl;
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Guard app pages. Leave APIs, login, unauthorized, and static assets public
     * (route handlers enforce their own session checks).
     */
    "/((?!login|unauthorized|api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
