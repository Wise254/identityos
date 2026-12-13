import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, User, Briefcase, Mail, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // 1. Fetch user's identities
  const { data: identities, error: idError } = await supabase
    .from("identities")
    .select("*")
    .eq("user_id", user?.id);

  const identityIds = identities?.map(i => i.id) || [];

  // 2. Fetch stats (with empty array guard)
  let viewsCount = 0;
  let projectsCount = 0;
  let messagesCount = 0;

  if (identityIds.length > 0) {
    const { count: vCount, error: vErr } = await supabase
      .from("analytics_events")
      .select("*", { count: "exact", head: true })
      .in("identity_id", identityIds)
      .eq("event_type", "page_view");
      
    if (vErr) console.error("Views error:", vErr);
    viewsCount = vCount || 0;

    const { count: pCount, error: pErr } = await supabase
      .from("portfolio_projects")
      .select("*", { count: "exact", head: true })
      .in("identity_id", identityIds);
      
    if (pErr) console.error("Projects error:", pErr);
    projectsCount = pCount || 0;

    const { count: mCount, error: mErr } = await supabase
      .from("contact_submissions")
      .select("*", { count: "exact", head: true })
      .in("identity_id", identityIds)
      .eq("is_read", false);
      
    if (mErr) console.error("Messages error:", mErr);
    messagesCount = mCount || 0;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">
          Welcome back
        </h2>
        <p className="text-[#777777] mt-1">
          Here is what is happening with your digital identity today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-none border-[#EAEAEA] bg-white">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-[#777777]">Active Identities</CardTitle>
            <User className="w-4 h-4 text-[#7657F6]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-[#171717]">{identities?.length || 0}</div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-[#EAEAEA] bg-white">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-[#777777]">Total Views</CardTitle>
            <Eye className="w-4 h-4 text-[#7657F6]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-[#171717]">{viewsCount}</div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-[#EAEAEA] bg-white">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-[#777777]">Portfolio Projects</CardTitle>
            <Briefcase className="w-4 h-4 text-[#7657F6]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-[#171717]">{projectsCount}</div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-[#EAEAEA] bg-white">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-[#777777]">Unread Messages</CardTitle>
            <Mail className="w-4 h-4 text-[#7657F6]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-[#171717]">{messagesCount}</div>
          </CardContent>
        </Card>
      </div>

      {identities?.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <h3 className="text-lg font-medium text-[#171717]">Create your first identity</h3>
          <p className="text-[#777777] mt-1 mb-6 max-w-sm mx-auto">
            You haven't created any digital identities yet. Start by creating one to showcase your work.
          </p>
          <Link 
            href="/dashboard/identities/new"
            className="inline-block bg-[#7657F6] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#6344e5] transition-colors"
          >
            Create Identity
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-8">
          <h3 className="text-lg font-semibold text-[#171717] mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <Link href="/dashboard/identities/new">
              <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5] gap-2">
                <Plus className="w-4 h-4" /> New Identity
              </Button>
            </Link>
            <Link href="/dashboard/portfolio/new">
              <Button variant="outline" className="gap-2">
                <Plus className="w-4 h-4" /> New Project
              </Button>
            </Link>
            <Link href="/dashboard/cards/new">
              <Button variant="outline" className="gap-2">
                <Plus className="w-4 h-4" /> New Card
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}