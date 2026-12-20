"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  User,
  Globe,
  Briefcase,
  CreditCard,
  BarChart3,
  Settings,
  Inbox,
  ChevronDown,
  Plus,
  Check,
} from "lucide-react";

const navItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Identities", href: "/dashboard/identities", icon: User },
  { name: "Inbox", href: "/dashboard/messages", icon: Inbox },
  { name: "Portfolio", href: "/dashboard/portfolio", icon: Briefcase },
  { name: "Digital Cards", href: "/dashboard/cards", icon: CreditCard },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Domains", href: "/dashboard/domains", icon: Globe },
];

type Identity = {
  id: string;
  full_name: string | null;
  username: string;
  profile_image_url?: string | null;
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const [identities, setIdentities] = useState<Identity[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingIdentities, setLoadingIdentities] = useState(true);

  useEffect(() => {
    const fetchIdentities = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("identities")
        .select("id, full_name, username, profile_image_url")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setIdentities(data || []);
      setLoadingIdentities(false);
    };
    fetchIdentities();
  }, []);

  // Determine the currently active identity from the URL
  const activeIdentityMatch = pathname.match(/\/(?:identities|studio)\/([^/]+)/);
  const activeIdentityId = activeIdentityMatch?.[1];
  const activeIdentity = identities.find((i) => i.id === activeIdentityId);

  return (
    <aside className="w-64 border-r border-[#EAEAEA] bg-white flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[#EAEAEA]">
        <Link href="/dashboard" className="text-xl font-semibold tracking-tight text-[#171717]">
          IdentityOS
        </Link>
      </div>

      {/* Identity Switcher */}
      <div className="px-3 pt-4 pb-2 relative">
        {loadingIdentities ? (
          <div className="h-12 rounded-lg bg-[#F8F8F6] animate-pulse" />
        ) : identities.length === 0 ? (
          <Link
            href="/dashboard/identities/new"
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[#F0ECFF] text-[#7657F6] text-sm font-medium hover:bg-[#E5DDFF] transition-colors"
          >
            <Plus className="w-4 h-4" /> Create first identity
          </Link>
        ) : (
          <>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#F8F8F6] hover:bg-[#F0ECFF] transition-colors text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#7657F6] text-white text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden">
                  {(activeIdentity?.profile_image_url || identities[0]?.profile_image_url) ? (
                    <img
                      src={(activeIdentity?.profile_image_url || identities[0]?.profile_image_url) as string}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (activeIdentity?.full_name || identities[0]?.full_name)?.charAt(0) || "?"
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#171717] truncate">
                    {activeIdentity?.full_name || identities[0]?.full_name || "Unnamed"}
                  </p>
                  <p className="text-[10px] text-[#777777] truncate">
                    @{activeIdentity?.username || identities[0]?.username}
                  </p>
                </div>
              </div>
              <ChevronDown className={cn("w-4 h-4 text-[#777777] shrink-0 transition-transform", dropdownOpen && "rotate-180")} />
            </button>

            {dropdownOpen && (
              <div className="absolute left-3 right-3 top-full mt-1 bg-white border border-[#EAEAEA] rounded-lg shadow-lg z-50 overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  {identities.map((identity) => {
                    const isActive = identity.id === activeIdentityId;
                    return (
                      <Link
                        key={identity.id}
                        href={`/dashboard/identities/${identity.id}`}
                        onClick={() => setDropdownOpen(false)}
                        className={cn(
                          "flex items-center justify-between px-3 py-2 text-sm transition-colors",
                          isActive
                            ? "bg-[#F0ECFF] text-[#7657F6]"
                            : "text-[#171717] hover:bg-[#F8F8F6]"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{identity.full_name || "Unnamed"}</p>
                          <p className="text-[10px] text-[#777777] truncate">@{identity.username}</p>
                        </div>
                        {isActive && <Check className="w-3.5 h-3.5" />}
                      </Link>
                    );
                  })}
                </div>
                <div className="border-t border-[#EAEAEA] p-1">
                  <Link
                    href="/dashboard/identities/new"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#7657F6] hover:bg-[#F8F8F6] rounded-md"
                  >
                    <Plus className="w-3.5 h-3.5" /> New identity
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#F0ECFF] text-[#7657F6]"
                  : "text-[#777777] hover:bg-[#F8F8F6] hover:text-[#171717]"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-3 border-t border-[#EAEAEA] space-y-1">
        <Link
          href="/dashboard/billing"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            pathname === "/dashboard/billing"
              ? "bg-[#F0ECFF] text-[#7657F6]"
              : "text-[#777777] hover:bg-[#F8F8F6] hover:text-[#171717]"
          )}
        >
          <CreditCard className="w-5 h-5" />
          Billing
        </Link>
        <Link
          href="/dashboard/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            pathname === "/dashboard/settings"
              ? "bg-[#F0ECFF] text-[#7657F6]"
              : "text-[#777777] hover:bg-[#F8F8F6] hover:text-[#171717]"
          )}
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
      </div>
    </aside>
  );
}