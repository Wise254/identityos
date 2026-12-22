import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function VerifyEmailPromptPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#F0ECFF] flex items-center justify-center mb-4">
          <Mail className="w-8 h-8 text-[#7657F6]" />
        </div>
        <h1 className="text-2xl font-semibold text-[#171717]">Verify your email</h1>
        <p className="text-sm text-[#777777] mt-2 mb-6">
          We sent a verification link to{" "}
          {user?.email ? (
            <strong className="text-[#171717]">{user.email}</strong>
          ) : (
            "your email"
          )}
          . Click it to activate your account.
        </p>
        <div className="text-xs text-[#777777] bg-[#F8F8F6] p-3 rounded-lg border border-[#EAEAEA] mb-6">
          Didn&apos;t receive an email? Check your spam folder. Links may take up to 5 minutes to arrive.
        </div>
        <Link href="/login">
          <Button variant="outline" className="w-full">Back to login</Button>
        </Link>
      </div>
    </div>
  );
}