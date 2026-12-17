"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  User,
  CreditCard,
  BarChart3,
  ShieldAlert,
} from "lucide-react";

const navItems = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Identities", href: "/admin/identities", icon: User },
  { name: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
  { name: "Platform Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Moderation", href: "/admin/moderation", icon: ShieldAlert },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-[#EAEAEA] bg-white flex flex-col h-screen sticky top-0">
      <div className="h-16 flex items-center px-6 border-b border-[#EAEAEA]">
        <Link href="/admin" className="text-lg font-semibold tracking-tight text-[#171717]">
          IdentityOS <span className="text-[#D94B55] text-xs align-top">ADMIN</span>
        </Link>
      </div>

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
                  ? "bg-[#FFEEEF] text-[#D94B55]"
                  : "text-[#777777] hover:bg-[#F8F8F6] hover:text-[#171717]"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}