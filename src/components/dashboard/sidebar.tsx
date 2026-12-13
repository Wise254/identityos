"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  User, 
  Globe, 
  Briefcase, 
  CreditCard, 
  BarChart3, 
  Settings,
  Inbox
} from "lucide-react";

const navItems = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Identities", href: "/dashboard/identities", icon: User },
  { name: "Inbox", href: "/dashboard/messages", icon: Inbox },
  { name: "Website Studio", href: "/dashboard/studio", icon: Globe },
  { name: "Portfolio", href: "/dashboard/portfolio", icon: Briefcase },
  { name: "Digital Cards", href: "/dashboard/cards", icon: CreditCard },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-[#EAEAEA] bg-white flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[#EAEAEA]">
        <Link href="/" className="text-xl font-semibold tracking-tight text-[#171717]">
          IdentityOS
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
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