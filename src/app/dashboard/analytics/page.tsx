import { createClient } from "@/lib/supabase/server";
import { Eye, Users, Monitor, Smartphone, Tablet, Activity, FileText, MousePointerClick, Briefcase } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const range = params.range || "30";

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: identities } = await supabase
    .from("identities")
    .select("id")
    .eq("user_id", user?.id);

  const identityIds = identities?.map((i) => i.id) || [];

  // Date range
  let fromDate: Date;
  let toDate: Date = new Date();

  if (range === "custom" && params.from && params.to) {
    fromDate = new Date(params.from);
    toDate = new Date(params.to);
    toDate.setHours(23, 59, 59, 999);
  } else {
    const days = parseInt(range, 10) || 30;
    // eslint-disable-next-line react-hooks/purity
    fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  }

  const fromISO = fromDate.toISOString();
  const toISO = toDate.toISOString();

  // Fetch ALL events for the date range (any type)
  const { data: allEvents } = await supabase
    .from("analytics_events")
    .select("*")
    .in("identity_id", identityIds)
    .gte("created_at", fromISO)
    .lte("created_at", toISO)
    .order("created_at", { ascending: false });

  const events = allEvents || [];

  // Page view stats
  const pageViews = events.filter((e) => e.event_type === "page_view");
  const totalViews = pageViews.length;
  const uniqueVisitors = new Set(pageViews.map((e) => e.visitor_id).filter(Boolean)).size;
  const totalSessions = new Set(pageViews.map((e) => e.session_id).filter(Boolean)).size;

  // Device breakdown (from page views)
  const devices = {
    desktop: pageViews.filter((e) => e.device_type === "desktop").length,
    mobile: pageViews.filter((e) => e.device_type === "mobile").length,
    tablet: pageViews.filter((e) => e.device_type === "tablet").length,
  };

  // Top pages — group page_view events by path
  const pageViewCounts = new Map<string, number>();
  pageViews.forEach((e) => {
    if (e.path) {
      pageViewCounts.set(e.path, (pageViewCounts.get(e.path) || 0) + 1);
    }
  });
  const topPages = Array.from(pageViewCounts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Event breakdown (all event types)
  const eventCounts = new Map<string, number>();
  events.forEach((e) => {
    eventCounts.set(e.event_type, (eventCounts.get(e.event_type) || 0) + 1);
  });
  const eventBreakdown = Array.from(eventCounts.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  // Project performance (project_view events)
  const projectViews = events.filter((e) => e.event_type === "project_view");
  const projectViewCounts = new Map<string, number>();
  projectViews.forEach((e) => {
    if (e.path) {
      projectViewCounts.set(e.path, (projectViewCounts.get(e.path) || 0) + 1);
    }
  });
  const topProjects = Array.from(projectViewCounts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Analytics</h2>
          <p className="text-[#777777] mt-1">Real insights into your digital presence.</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/dashboard/analytics?range=7"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              range === "7" ? "bg-[#F0ECFF] text-[#7657F6]" : "bg-white text-[#777777] border border-[#EAEAEA] hover:bg-[#F8F8F6]"
            }`}
          >
            7 days
          </Link>
          <Link
            href="/dashboard/analytics?range=30"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              range === "30" ? "bg-[#F0ECFF] text-[#7657F6]" : "bg-white text-[#777777] border border-[#EAEAEA] hover:bg-[#F8F8F6]"
            }`}
          >
            30 days
          </Link>
          <Link
            href="/dashboard/analytics?range=90"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              range === "90" ? "bg-[#F0ECFF] text-[#7657F6]" : "bg-white text-[#777777] border border-[#EAEAEA] hover:bg-[#F8F8F6]"
            }`}
          >
            90 days
          </Link>
        </div>
      </div>

      {/* Custom range form */}
      <details className="bg-white border border-[#EAEAEA] rounded-xl">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-[#171717] list-none flex items-center justify-between">
          <span>Custom date range</span>
          <span className="text-xs text-[#777777]">
            {range === "custom" && params.from && params.to
              ? `${params.from} → ${params.to}`
              : "Expand"}
          </span>
        </summary>
        <form method="GET" className="px-4 pb-4 flex flex-col sm:flex-row gap-3">
          <input type="hidden" name="range" value="custom" />
          <div className="flex-1">
            <label className="text-xs text-[#777777] block mb-1">From</label>
            <input
              type="date"
              name="from"
              defaultValue={params.from || ""}
              required
              className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] bg-[#F8F8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-[#777777] block mb-1">To</label>
            <input
              type="date"
              name="to"
              defaultValue={params.to || ""}
              required
              className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] bg-[#F8F8F6] text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="px-6 py-2 bg-[#7657F6] text-white text-sm font-medium rounded-lg hover:bg-[#6344e5] h-[38px]"
            >
              Apply
            </button>
          </div>
        </form>
      </details>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <h3 className="text-sm font-medium text-[#777777]">Unique Visitors</h3>
          </div>
          <p className="text-4xl font-semibold text-[#171717]">{uniqueVisitors}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#F0ECFF] rounded-lg text-[#7657F6]">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-medium text-[#777777]">Sessions</h3>
          </div>
          <p className="text-4xl font-semibold text-[#171717]">{totalSessions}</p>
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

      {/* Top Pages + Event Breakdown — 2 column */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Pages */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#EAEAEA] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#7657F6]" />
            <h3 className="text-base font-semibold text-[#171717]">Top Pages</h3>
          </div>
          {topPages.length === 0 ? (
            <div className="p-6 text-sm text-[#777777] text-center">
              No page views yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#EAEAEA]">
              {topPages.map((page) => (
                <li key={page.path} className="px-6 py-3 flex items-center justify-between">
                  <span className="text-sm text-[#171717] font-mono truncate">{page.path}</span>
                  <span className="text-sm font-semibold text-[#7657F6] shrink-0 ml-2">
                    {page.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Event Breakdown */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#EAEAEA] flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 text-[#7657F6]" />
            <h3 className="text-base font-semibold text-[#171717]">Event Breakdown</h3>
          </div>
          {eventBreakdown.length === 0 ? (
            <div className="p-6 text-sm text-[#777777] text-center">
              No events yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#EAEAEA]">
              {eventBreakdown.map((ev) => (
                <li key={ev.type} className="px-6 py-3 flex items-center justify-between">
                  <span className="text-sm text-[#171717] capitalize">
                    {ev.type.replace(/_/g, " ")}
                  </span>
                  <span className="text-sm font-semibold text-[#7657F6] shrink-0 ml-2">
                    {ev.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Project Performance */}
      {topProjects.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#EAEAEA] flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#7657F6]" />
            <h3 className="text-base font-semibold text-[#171717]">Project Performance</h3>
          </div>
          <ul className="divide-y divide-[#EAEAEA]">
            {topProjects.map((proj) => (
              <li key={proj.path} className="px-6 py-3 flex items-center justify-between">
                <span className="text-sm text-[#171717] font-mono truncate">{proj.path}</span>
                <span className="text-sm font-semibold text-[#7657F6] shrink-0 ml-2">
                  {proj.count} views
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA]">
          <h3 className="text-lg font-semibold text-[#171717]">Recent Activity</h3>
        </div>
        {events.length === 0 ? (
          <div className="p-12 text-center text-[#777777]">
            No activity in this period.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8F8F6] text-[#777777]">
              <tr>
                <th className="px-6 py-3 font-medium">Event</th>
                <th className="px-6 py-3 font-medium">Path</th>
                <th className="px-6 py-3 font-medium">Device</th>
                <th className="px-6 py-3 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {events.slice(0, 15).map((event) => (
                <tr key={event.id} className="hover:bg-[#F8F8F6]">
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#F0ECFF] text-[#7657F6] capitalize">
                      {event.event_type.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-[#171717] font-mono text-xs truncate max-w-xs">
                    {event.path}
                  </td>
                  <td className="px-6 py-4 text-[#777777] capitalize text-xs">
                    {event.device_type}
                  </td>
                  <td className="px-6 py-4 text-right text-[#777777] text-xs">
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