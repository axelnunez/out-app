import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  console.log("auth callback hit, code exists:", !!code);
  console.log(
    "SUPABASE_URL:",
    process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30)
  );
  console.log(
    "ANON_KEY exists:",
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (code) {
    const cookieStore = cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch (error) {
              // called from Server Component context, ignore
              console.error("cookie set error:", error);
            }
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    console.log("exchange result, error:", error?.message || "none");

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // use admin client to bypass RLS for profile check
        const admin = createAdminClient();
        const { data: profile } = await admin
          .from("users")
          .select("id")
          .eq("id", user.id)
          .limit(1);

        if (profile && profile.length > 0) {
          return NextResponse.redirect(`${origin}/home`);
        }

        return NextResponse.redirect(`${origin}/onboarding`);
      }
    } else {
      console.error("auth callback exchange error:", error);
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
