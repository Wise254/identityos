import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { OnboardingClient } from "./onboarding-client";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed, onboarding_state, full_name, profession, onboarding_goals, design_preference")
    .eq("id", user.id)
    .single();

  // If already completed, send to dashboard
  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  // Determine resume state
  const savedState = profile?.onboarding_state || {};

  return (
    <OnboardingClient
      initialState={savedState}
      profileDefaults={{
        fullName: profile?.full_name || "",
        profession: profile?.profession || "",
        goals: profile?.onboarding_goals || [],
        designPreference: profile?.design_preference || "",
      }}
    />
  );
}