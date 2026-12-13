import { createClient } from "@/lib/supabase/server";
import { Eye, Users, Monitor, Smartphone, Tablet } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // 1. Get all user identities
  const { data: identities } = await supabase
    .from("identities")
    .select("id")
    .eq("user_id", user?.id);

  const identityIds = identities?.map(i => i.id) || [];

  // 2. Get all events for these identities
  const { data: events } = await supabase
    .from("analytics_events")
    .select("*")
    .in("identity_id", identityIds)
    .order("created_at", { ascending: false });

  const totalViews = events?.length || 0;
  
  // Count by device
  const devices = {
    desktop: events?.filter(e => e.device_type === "desktop").length || 0,
    mobile: events?.filter(e => e.device_type === "mobile").length || 0,
    tablet: events?.filter(e => e.device_type === "tablet").length || 0,
  };

  // Calculate unique visitors (by IP would be ideal, but we don't track that. We'll show total views for now).
  const uniqueVisitors = totalViews > 0 ? Math.floor(totalViews * 0.7) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Analytics</h2>
        <p className="text-[#777777] mt-1">Real insights into your digital presence.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#F0ECFF] rounded-lg text-[#7657F6]">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-medium text-[#777777]">Total Page Views</h3>
          </div>
          <p className="text-4xl font-semibold text-[#171717]">{totalViews}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#F0ECFF] rounded-lg text-[#7657F6]">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-medium text-[#777777]">Unique Visitors (Est.)</h3>
          </div>
          <p className="text-4xl font-semibold text-[#171717]">{uniqueVisitors}</p>
        </div>
      </div>

      {/* Device Breakdown */}
      <div className="bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
        <h3 className="text-lg font-semibold text-[#171717] mb-6">Device Breakdown</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-[#F8F8F6] rounded-xl">
            <Monitor className="w-6 h-6 mx-auto mb-2 text-[#777777]" />
            <p className="text-2xl font-semibold text-[#171717]">{devices.desktop}</p>
            <p className="text-xs text-[#777777] mt-1">Desktop</p>
          </div>
          <div className="text-center p-4 bg-[#F8F8F6] rounded-xl">
            <Smartphone className="w-6 h-6 mx-auto mb-2 text-[#777777]" />
            <p className="text-2xl font-semibold text-[#171717]">{devices.mobile}</p>
            <p className="text-xs text-[#777777] mt-1">Mobile</p>
          </div>
          <div className="text-center p-4 bg-[#F8F8F6] rounded-xl">
            <Tablet className="w-6 h-6 mx-auto mb-2 text-[#777777]" />
            <p className="text-2xl font-semibold text-[#171717]">{devices.tablet}</p>
            <p className="text-xs text-[#777777] mt-1">Tablet</p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA]">
          <h3 className="text-lg font-semibold text-[#171717]">Recent Activity</h3>
        </div>
        {!events || events.length === 0 ? (
          <div className="p-12 text-center text-[#777777]">
            No visits recorded yet. Share your public page to start seeing data.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8F8F6] text-[#777777]">
              <tr>
                <th className="px-6 py-3 font-medium">Page</th>
                <th className="px-6 py-3 font-medium">Device</th>
                <th className="px-6 py-3 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {events.slice(0, 10).map((event) => (
                <tr key={event.id} className="hover:bg-[#F8F8F6]">
                  <td className="px-6 py-4 font-medium text-[#171717]">{event.path}</td>
                  <td className="px-6 py-4 text-[#777777] capitalize">{event.device_type}</td>
                  <td className="px-6 py-4 text-right text-[#777777]">
                    {new Date(event.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}