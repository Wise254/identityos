"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] px-4">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">
            Reset your password
          </h2>
          <p className="mt-2 text-sm text-[#777777]">
            Remembered it?{" "}
            <Link href="/login" className="font-medium text-[#7657F6] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {sent ? (
          <div className="p-6 rounded-xl bg-[#16865B]/10 text-center">
            <h3 className="text-[#16865B] font-semibold mb-2">Check your email</h3>
            <p className="text-sm text-[#16865B]/80">
              We sent a password reset link to <strong>{email}</strong>. Click it to set a new password.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#7657F6] text-white hover:bg-[#6344e5] rounded-[10px] h-11"
            >
              {loading ? "Sending..." : "Send reset link"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}