import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function AuthGuard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check email verification
  // If Supabase's "Confirm email" is ON, unverified users will have
  // email_confirmed_at = null. We enforce that here.
  // If Supabase's "Confirm email" is OFF, email is auto-confirmed at signup.
  if (!user.email_confirmed_at) {
    redirect("/verify-email");
  }

  // Check if onboarding is complete
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", user.id)
    .single();

  if (profile && !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  return null;
}