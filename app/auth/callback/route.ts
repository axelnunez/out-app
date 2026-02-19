import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // check if user has a row in the users table
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const admin = createAdminClient();
        const { data: userRow } = await admin
          .from("users")
          .select("id")
          .eq("id", user.id)
          .limit(1);

        if (userRow && userRow.length > 0) {
          // existing user — go home
          return NextResponse.redirect(`${origin}/home`);
        }
      }

      // new user — needs onboarding
      return NextResponse.redirect(`${origin}/onboarding`);
    }

    console.error("auth callback error:", error);
  }

  // redirect to root on error
  return NextResponse.redirect(`${origin}/`);
}
