import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/privacy",
  "/terms",
  "/auth/callback",
];

// routes that start with these prefixes are public
const PUBLIC_PREFIXES = [
  "/invite/",
  "/api/",
  "/_next/",
  "/sw.js",
  "/manifest.json",
  "/favicon",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // skip public static/api routes
  if (
    PUBLIC_ROUTES.includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  // create supabase client with cookie handling for middleware
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // refresh session (important for token refresh)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // onboarding is semi-protected: allow both authed and unauthed (invite flow)
  if (pathname === "/onboarding" || pathname.startsWith("/onboarding")) {
    return response;
  }

  // protected routes: redirect to / if not authenticated
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
