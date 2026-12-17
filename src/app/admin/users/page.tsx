import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("id, full_name, email, is_admin, onboarding_completed, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#171717]">Users</h2>
        <p className="text-sm text-[#777777] mt-1">
          All registered accounts. Showing the most recent 100.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F8F8F6] text-[#777777] text-left">
            <tr>
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Role</th>
              <th className="px-6 py-3 font-medium text-right">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {users?.map((user) => (
              <tr key={user.id} className="hover:bg-[#F8F8F6]">
                <td className="px-6 py-4 font-medium text-[#171717]">
                  {user.full_name || "—"}
                </td>
                <td className="px-6 py-4 text-[#777777]">{user.email}</td>
                <td className="px-6 py-4">
                  {user.onboarding_completed ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#16865B]/10 text-[#16865B]">
                      Active
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#D99A35]/10 text-[#D99A35]">
                      Onboarding
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {user.is_admin ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#D94B55] text-white font-semibold uppercase">
                      Admin
                    </span>
                  ) : (
                    <span className="text-xs text-[#777777]">User</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right text-[#777777]">
                  {format(new Date(user.created_at), "MMM d, yyyy")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}