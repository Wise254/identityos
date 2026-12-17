"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Copy, Globe, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";

type Domain = {
  id: string;
  domain: string;
  identity_id: string | null;
  verification_token: string;
  verified: boolean;
  status: string;
};

type Identity = {
  id: string;
  full_name: string | null;
  username: string;
};

export function DomainsManager({
  domains,
  identities,
}: {
  domains: Domain[];
  identities: Identity[];
}) {
  const [newDomain, setNewDomain] = useState("");
  const [selectedIdentity, setSelectedIdentity] = useState(identities[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Normalize the domain — remove protocol, trailing slashes
    const cleanDomain = newDomain
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "")
      .trim();

    if (!cleanDomain.includes(".")) {
      setMessage({ type: "error", text: "Please enter a valid domain (e.g. janedoe.com)" });
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage({ type: "error", text: "You must be logged in." });
      setLoading(false);
      return;
    }

    // Generate a verification token
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    const { error } = await supabase.from("domains").insert({
      user_id: user.id,
      identity_id: selectedIdentity || null,
      domain: cleanDomain,
      verification_token: token,
    });

    if (error) {
      if (error.code === "23505") {
        setMessage({ type: "error", text: "This domain has already been added." });
      } else {
        setMessage({ type: "error", text: error.message });
      }
    } else {
      setNewDomain("");
      router.refresh();
    }
    setLoading(false);
  };

  const handleVerify = async (domainId: string) => {
    setVerifying(domainId);
    setMessage(null);

    const response = await fetch("/api/domains/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domainId }),
    });

    const result = await response.json();

    if (result.verified) {
      setMessage({ type: "success", text: "Domain verified! You can now add a CNAME record to point it to us." });
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.message || "DNS record not found yet." });
    }

    setVerifying(null);
  };

  const handleDelete = async (domainId: string) => {
    if (!confirm("Remove this domain? Your identity will still be accessible at identityos.com/[username].")) return;

    const { error } = await supabase.from("domains").delete().eq("id", domainId);
    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      router.refresh();
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-xl text-sm flex items-start gap-3 ${
            message.type === "success"
              ? "bg-[#16865B]/10 text-[#16865B]"
              : "bg-[#D94B55]/10 text-[#D94B55]"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Add domain form */}
      <form
        onSubmit={handleAdd}
        className="bg-white p-6 rounded-2xl border border-[#EAEAEA] space-y-4 shadow-sm"
      >
        <h3 className="text-base font-semibold text-[#171717]">Add a domain</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Label className="text-xs text-[#777777]">Domain</Label>
            <Input
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="janedoe.com"
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs text-[#777777]">Connect to</Label>
            <select
              value={selectedIdentity}
              onChange={(e) => setSelectedIdentity(e.target.value)}
              className="mt-1 w-full h-10 rounded-md border border-[#EAEAEA] bg-white px-3 text-sm"
            >
              <option value="">— Select identity —</option>
              {identities.map((id) => (
                <option key={id.id} value={id.id}>
                  {id.full_name || id.username}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button
          type="submit"
          disabled={loading || !newDomain}
          className="bg-[#7657F6] text-white hover:bg-[#6344e5]"
        >
          {loading ? "Adding..." : "Add domain"}
        </Button>
      </form>

      {/* Domain list */}
      {domains.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <Globe className="w-12 h-12 text-[#EAEAEA] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#171717]">No domains yet</h3>
          <p className="text-[#777777] mt-1 max-w-sm mx-auto">
            Add a domain above to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {domains.map((domain) => {
            const identity = identities.find((i) => i.id === domain.identity_id);
            const txtRecordName = `_identityos-verify.${domain.domain}`;
            const txtRecordValue = `identityos-verify=${domain.verification_token}`;

            return (
              <div
                key={domain.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] p-6 space-y-4"
              >
                {/* Domain header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#F0ECFF] text-[#7657F6] flex items-center justify-center">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#171717]">{domain.domain}</p>
                      <p className="text-xs text-[#777777]">
                        {identity ? `→ ${identity.full_name || identity.username}` : "Not connected"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {domain.verified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-[#16865B]/10 text-[#16865B]">
                        <Check className="w-3 h-3" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-[#D99A35]/10 text-[#D99A35]">
                        Pending
                      </span>
                    )}
                    <button
                      onClick={() => handleDelete(domain.id)}
                      className="text-[#D94B55] hover:bg-red-50 p-2 rounded-lg"
                      title="Remove domain"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {!domain.verified && (
                  <>
                    <div className="bg-[#F8F8F6] rounded-xl p-4 space-y-3">
                      <p className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                        Step 1: Add a DNS TXT record
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 bg-white rounded-lg p-3 border border-[#EAEAEA]">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold text-[#777777] uppercase">Name / Host</p>
                            <p className="text-sm font-mono text-[#171717] truncate">
                              {txtRecordName}
                            </p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(txtRecordName, `name-${domain.id}`)}
                            className="text-[#777777] hover:text-[#171717] p-1.5"
                          >
                            {copied === `name-${domain.id}` ? (
                              <Check className="w-4 h-4 text-[#16865B]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 bg-white rounded-lg p-3 border border-[#EAEAEA]">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold text-[#777777] uppercase">Value</p>
                            <p className="text-sm font-mono text-[#171717] break-all">
                              {txtRecordValue}
                            </p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(txtRecordValue, `value-${domain.id}`)}
                            className="text-[#777777] hover:text-[#171717] p-1.5"
                          >
                            {copied === `value-${domain.id}` ? (
                              <Check className="w-4 h-4 text-[#16865B]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        onClick={() => handleVerify(domain.id)}
                        disabled={verifying === domain.id}
                        className="bg-[#7657F6] text-white hover:bg-[#6344e5]"
                      >
                        {verifying === domain.id ? "Checking DNS..." : "Verify domain"}
                      </Button>
                    </div>
                  </>
                )}

                {domain.verified && (
                  <div className="bg-[#F8F8F6] rounded-xl p-4 space-y-3">
                    <p className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                      Step 2: Point your domain to IdentityOS
                    </p>
                    <p className="text-sm text-[#777777]">
                      Add a <strong>CNAME</strong> record in your DNS settings:
                    </p>
                    <div className="flex items-center justify-between gap-2 bg-white rounded-lg p-3 border border-[#EAEAEA]">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-[#777777] uppercase">Type</p>
                        <p className="text-sm font-mono text-[#171717]">CNAME</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white rounded-lg p-3 border border-[#EAEAEA]">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-[#777777] uppercase">Name / Host</p>
                        <p className="text-sm font-mono text-[#171717]">@</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white rounded-lg p-3 border border-[#EAEAEA]">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-[#777777] uppercase">Value / Target</p>
                        <p className="text-sm font-mono text-[#171717] break-all">
                          {process.env.NEXT_PUBLIC_VERCEL_DOMAIN || "cname.identityos.com"}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            process.env.NEXT_PUBLIC_VERCEL_DOMAIN || "cname.identityos.com",
                            `cname-${domain.id}`
                          )
                        }
                        className="text-[#777777] hover:text-[#171717] p-1.5"
                      >
                        {copied === `cname-${domain.id}` ? (
                          <Check className="w-4 h-4 text-[#16865B]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-[#777777] italic">
                      Note: Full custom-domain routing requires DNS propagation and CNAME configuration with your hosting provider. Domain verification is live; routing will activate once DNS is fully propagated.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}