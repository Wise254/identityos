import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; error?: string; error_description?: string }>;
}) {
  const params = await searchParams;

  // Supabase sends an error if the link expired or is invalid
  if (params.error || params.error_description) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] p-4">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#D94B55]/10 flex items-center justify-center mb-4">
            <XCircle className="w-8 h-8 text-[#D94B55]" />
          </div>
          <h1 className="text-2xl font-semibold text-[#171717]">Verification failed</h1>
          <p className="text-sm text-[#777777] mt-2 mb-6">
            {params.error_description || "The verification link is invalid or has expired."}
          </p>
          <Link href="/login">
            <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5]">Go to login</Button>
          </Link>
        </div>
      </div>
    );
  }

  // If token_hash and type are present, verify with Supabase
  if (params.token_hash && params.type) {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      token_hash: params.token_hash,
      type: params.type as "signup" | "email" | "recovery" | "invite" | "magiclink" | "email_change",
    });

    if (error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] p-4">
          <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#D94B55]/10 flex items-center justify-center mb-4">
              <XCircle className="w-8 h-8 text-[#D94B55]" />
            </div>
            <h1 className="text-2xl font-semibold text-[#171717]">Verification failed</h1>
            <p className="text-sm text-[#777777] mt-2 mb-6">{error.message}</p>
            <Link href="/login">
              <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5]">Go to login</Button>
            </Link>
          </div>
        </div>
      );
    }

    // Success — check onboarding status and route accordingly
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", user.id)
        .single();

      if (profile?.onboarding_completed) {
        redirect("/dashboard");
      } else {
        redirect("/onboarding");
      }
    }
  }

  // Fallback — no params, show a helpful message
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#F0ECFF] flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-[#7657F6]" />
        </div>
        <h1 className="text-2xl font-semibold text-[#171717]">Verification</h1>
        <p className="text-sm text-[#777777] mt-2 mb-6">
          Check your email for a verification link.
        </p>
        <Link href="/login">
          <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5]">Go to login</Button>
        </Link>
      </div>
    </div>
  );
}