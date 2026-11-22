import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/api/health")
  ) {
    return NextResponse.next();
  }

  const basicAuth = req.headers.get("authorization");
  const expectedPassword = process.env.SITE_PASSWORD || "cimbom67";

  if (basicAuth) {
    const authValue = basicAuth.split(" ")[1];
    if (authValue) {
      try {
        const [user, pwd] = atob(authValue).split(":");
        if (pwd === expectedPassword) {
          return NextResponse.next();
        }
      } catch (e) {
        // ignore format error
      }
    }
  }

  return new NextResponse("Passwort erforderlich", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="RedFlag Radar Secure Access"',
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
