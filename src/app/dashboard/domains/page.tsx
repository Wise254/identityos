import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Globe, ArrowLeft } from "lucide-react";
import { DomainsManager } from "@/components/dashboard/domains-manager";

export const dynamic = "force-dynamic";

export default async function DomainsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: domains } = await supabase
    .from("domains")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  const { data: identities } = await supabase
    .from("identities")
    .select("id, full_name, username")
    .eq("user_id", user?.id);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Custom Domains</h2>
        <p className="text-[#777777] mt-1">
          Connect your own domain so visitors see <span className="font-mono text-xs bg-[#F8F8F6] px-2 py-0.5 rounded">yoursite.com</span> instead of an identityos.com URL.
        </p>
      </div>

      <DomainsManager
        domains={domains || []}
        identities={identities || []}
      />

      <div className="bg-[#F0ECFF] border border-[#7657F6]/20 rounded-2xl p-6 text-sm text-[#7657F6]">
        <p className="font-semibold mb-1">How it works</p>
        <ol className="list-decimal list-inside space-y-1 text-[#7657F6]/80">
          <li>Add your domain below — we&apos;ll generate a verification token.</li>
          <li>Add a DNS TXT record with the token (we&apos;ll show you exactly what to add).</li>
          <li>Click <strong>Verify</strong> — we&apos;ll check DNS in real-time.</li>
          <li>Once verified, add a CNAME pointing to our server.</li>
        </ol>
      </div>
    </div>
  );
}