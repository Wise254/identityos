"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOut, Bell } from "lucide-react";

export function DashboardHeader() {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="h-16 border-b border-[#EAEAEA] bg-white flex items-center justify-between px-8 sticky top-0 z-10">
      <div>
        <h1 className="text-lg font-medium text-[#171717]">Workspace</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="text-[#777777] hover:text-[#171717]">
          <Bell className="w-5 h-5" />
        </Button>
        
        <div className="h-6 w-px bg-[#EAEAEA]" />
        
        <Button 
          variant="ghost" 
          onClick={handleSignOut}
          className="text-[#777777] hover:text-[#D94B55] hover:bg-red-50 gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </Button>
      </div>
    </header>
  );
}