import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#F0ECFF] flex items-center justify-center mb-4">
          <Mail className="w-8 h-8 text-[#7657F6]" />
        </div>
        <h1 className="text-2xl font-semibold text-[#171717]">Check your email</h1>
        <p className="text-sm text-[#777777] mt-2 mb-6">
          We&apos;ve sent you a verification link. Click it to activate your account, then you&apos;ll be redirected to finish setting up your identity.
        </p>
        <div className="text-xs text-[#777777] bg-[#F8F8F6] p-3 rounded-lg border border-[#EAEAEA]">
          Didn&apos;t receive an email? Check your spam folder, or wait a few minutes. It may take up to 5 minutes to arrive.
        </div>
        <Link href="/login" className="block mt-6">
          <Button variant="outline" className="w-full">Back to login</Button>
        </Link>
      </div>
    </div>
  );
}