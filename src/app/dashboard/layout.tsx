import { Suspense } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/header";
import { AuthGuard } from "@/components/dashboard/auth-guard";

export const dynamic = 'force-dynamic';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F8F8F6]">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <main className="flex-1 p-8">
          <Suspense fallback={
            <div className="flex h-full items-center justify-center p-8">
              <div className="text-[#777777]">Loading workspace...</div>
            </div>
          }>
            <AuthGuard />
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}