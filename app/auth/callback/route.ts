import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const origin = request.nextUrl.origin;

  // default: redirect to root
  const redirectPath = "/";

  if (code) {
    // create a response we can attach cookies to
    const response = NextResponse.redirect(`${origin}/home`);

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // check if user already has a profile row
        const admin = createAdminClient();
        const { data: userRow } = await admin
          .from("users")
          .select("id")
          .eq("id", user.id)
          .limit(1);

        if (userRow && userRow.length > 0) {
          // existing user — rewrite redirect to /home
          response.headers.set("Location", `${origin}/home`);
          return response;
        }
      }

      // new user — redirect to onboarding (with session cookies)
      response.headers.set("Location", `${origin}/onboarding`);
      return response;
    }

    console.error("auth callback exchange error:", error);
  }

  // fallback: no code or error
  return NextResponse.redirect(`${origin}${redirectPath}`);
}
