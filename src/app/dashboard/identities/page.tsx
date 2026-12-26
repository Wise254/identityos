import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedGrid, AnimatedCard } from "@/components/dashboard/animated-grid";
import { IdentityActions } from "@/components/dashboard/identity-actions";

export default async function IdentitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ archived?: string }>;
}) {
  const params = await searchParams;
  const showArchived = params.archived === "1";

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: allIdentities } = await supabase
    .from("identities")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  const identities = allIdentities || [];
  const activeIdentities = identities.filter((i) => !i.archived);
  const archivedIdentities = identities.filter((i) => i.archived);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">My Identities</h2>
          <p className="text-[#777777] mt-1">Manage your digital presence spaces.</p>
        </div>
        <Link href="/dashboard/identities/new">
          <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5] gap-2">
            <Plus className="w-4 h-4" /> New Identity
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#EAEAEA]">
        <Link
          href="/dashboard/identities"
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            !showArchived
              ? "border-[#7657F6] text-[#7657F6]"
              : "border-transparent text-[#777777] hover:text-[#171717]"
          }`}
        >
          Active ({activeIdentities.length})
        </Link>
        <Link
          href="/dashboard/identities?archived=1"
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            showArchived
              ? "border-[#7657F6] text-[#7657F6]"
              : "border-transparent text-[#777777] hover:text-[#171717]"
          }`}
        >
          Archived ({archivedIdentities.length})
        </Link>
      </div>

      {(!showArchived && activeIdentities.length === 0) || (showArchived && archivedIdentities.length === 0) ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <h3 className="text-lg font-medium text-[#171717]">
            {showArchived ? "No archived identities" : "No identities yet"}
          </h3>
          <p className="text-[#777777] mt-1 mb-6 max-w-sm mx-auto">
            {showArchived
              ? "Identities you archive will appear here."
              : "You haven't created any digital identities. Start by creating one."}
          </p>
          {!showArchived && (
            <Link 
              href="/dashboard/identities/new"
              className="inline-block bg-[#7657F6] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#6344e5] transition-colors"
            >
              Create your first identity
            </Link>
          )}
        </div>
      ) : (
        <AnimatedGrid>
          {(showArchived ? archivedIdentities : activeIdentities).map((identity) => (
            <AnimatedCard key={identity.id}>
              <div className="bg-white border border-[#EAEAEA] rounded-2xl shadow-sm hover:shadow-md transition-shadow h-full flex flex-col relative">
                {/* Gradient banner with rounded top corners */}
                <div
                  className="h-24 w-full rounded-t-2xl"
                  style={{
                    background: `linear-gradient(to right, ${identity.theme_config?.accentColor || "#7657F6"}20, ${identity.theme_config?.accentColor || "#7657F6"}05)`,
                  }}
                />
                <div className="p-6 pt-0 relative flex-1 flex flex-col">
                  <div className="w-16 h-16 rounded-full border-4 border-white shadow-sm -mt-8 mb-4 flex items-center justify-center text-2xl font-semibold text-[#7657F6] bg-[#F0ECFF] overflow-hidden">
                    {identity.profile_image_url ? (
                      <img
                        src={identity.profile_image_url}
                        alt={identity.full_name || "Profile"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      identity.full_name?.charAt(0) || "?"
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-[#171717]">{identity.full_name || "Unnamed"}</h3>
                  <p className="text-sm text-[#777777] mb-4 flex-1">{identity.professional_title || "No title"}</p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#EAEAEA] mt-auto">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${identity.is_published ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {identity.is_published ? "Published" : "Draft"}
                    </span>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/identities/${identity.id}`}
                        className="text-sm font-medium text-[#777777] hover:text-[#171717]"
                      >
                        Edit
                      </Link>
                      <Link
                        href={`/dashboard/studio/${identity.id}`}
                        className="text-sm font-medium text-[#7657F6] hover:text-[#6344e5]"
                      >
                        Studio
                      </Link>
                      <IdentityActions identityId={identity.id} isArchived={identity.archived || false} />
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedCard>
          ))}
        </AnimatedGrid>
      )}
    </div>
  );
}