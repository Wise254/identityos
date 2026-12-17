import { createClient } from "@/lib/supabase/server";
import { Users, User, CreditCard, Eye } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  // Fetch real counts
  const { count: totalUsers } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const { count: totalIdentities } = await supabase
    .from("identities")
    .select("*", { count: "exact", head: true });

  const { count: publishedIdentities } = await supabase
    .from("identities")
    .select("*", { count: "exact", head: true })
    .eq("is_published", true);

  const { count: totalProjects } = await supabase
    .from("portfolio_projects")
    .select("*", { count: "exact", head: true });

  const { count: totalCards } = await supabase
    .from("business_cards")
    .select("*", { count: "exact", head: true });

  const { count: totalViews } = await supabase
    .from("analytics_events")
    .select("*", { count: "exact", head: true })
    .eq("event_type", "page_view");

  const { count: totalMessages } = await supabase
    .from("contact_submissions")
    .select("*", { count: "exact", head: true });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#171717]">Platform Overview</h2>
        <p className="text-sm text-[#777777] mt-1">Real-time metrics across all IdentityOS users.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={totalUsers || 0} icon={<Users className="w-4 h-4" />} />
        <StatCard label="Total Identities" value={totalIdentities || 0} icon={<User className="w-4 h-4" />} />
        <StatCard label="Published" value={publishedIdentities || 0} icon={<User className="w-4 h-4" />} />
        <StatCard label="Page Views" value={totalViews || 0} icon={<Eye className="w-4 h-4" />} />
        <StatCard label="Portfolio Projects" value={totalProjects || 0} icon={<User className="w-4 h-4" />} />
        <StatCard label="Business Cards" value={totalCards || 0} icon={<CreditCard className="w-4 h-4" />} />
        <StatCard label="Contact Messages" value={totalMessages || 0} icon={<User className="w-4 h-4" />} />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-[#777777] uppercase tracking-wider">{label}</p>
        <div className="text-[#D94B55]">{icon}</div>
      </div>
      <p className="text-3xl font-semibold text-[#171717]">{value}</p>
    </div>
  );
}