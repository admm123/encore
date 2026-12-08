import { NextResponse, type NextRequest } from "next/server";

/**
 * /admin is protected by one password (ADMIN_PASSWORD in .env) using the browser's
 * built-in login prompt. Any user name works. Without ADMIN_PASSWORD, /admin is closed.
 */
export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new NextResponse("Admin is disabled (set ADMIN_PASSWORD).", { status: 404 });

  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    const given = decoded.slice(decoded.indexOf(":") + 1);
    if (safeEqual(given, password)) return NextResponse.next();
  }
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Encore admin", charset="UTF-8"' },
  });
}

/** Compares without stopping at the first different character (no timing hints). */
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export const config = { matcher: ["/admin/:path*"] };
