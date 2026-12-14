"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // Listen for the PASSWORD_RECOVERY event from the reset link
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
      }
    });

    // Also check if user has a session (some reset links set this immediately)
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setReady(true);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F6] px-4">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl border border-[#EAEAEA] shadow-sm">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">
            Set a new password
          </h2>
          <p className="mt-2 text-sm text-[#777777]">
            Choose a strong password you&apos;ll remember.
          </p>
        </div>

        {!ready ? (
          <div className="p-4 text-center text-sm text-[#777777]">
            Verifying your reset link…
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#7657F6] text-white hover:bg-[#6344e5] rounded-[10px] h-11"
            >
              {loading ? "Updating..." : "Update password"}
            </Button>
          </form>
        )}

        <div className="text-center text-sm">
          <Link href="/login" className="text-[#777777] hover:text-[#171717]">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}