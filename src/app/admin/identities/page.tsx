import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminIdentitiesPage() {
  const supabase = await createClient();

  const { data: identities } = await supabase
    .from("identities")
    .select("id, username, full_name, professional_title, is_published, discoverable, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#171717]">Identities</h2>
        <p className="text-sm text-[#777777] mt-1">
          All identity pages across the platform.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F8F8F6] text-[#777777] text-left">
            <tr>
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Username</th>
              <th className="px-6 py-3 font-medium">Title</th>
              <th className="px-6 py-3 font-medium">Published</th>
              <th className="px-6 py-3 font-medium">Discovery</th>
              <th className="px-6 py-3 font-medium text-right">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {identities?.map((identity) => (
              <tr key={identity.id} className="hover:bg-[#F8F8F6]">
                <td className="px-6 py-4 font-medium text-[#171717]">
                  {identity.full_name || "—"}
                </td>
                <td className="px-6 py-4">
                  <Link
                    href={`/${identity.username}`}
                    target="_blank"
                    className="text-[#7657F6] hover:underline inline-flex items-center gap-1"
                  >
                    @{identity.username}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </td>
                <td className="px-6 py-4 text-[#777777]">
                  {identity.professional_title || "—"}
                </td>
                <td className="px-6 py-4">
                  {identity.is_published ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#16865B]/10 text-[#16865B]">
                      Published
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#F8F8F6] text-[#777777]">
                      Draft
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {identity.discoverable ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#7657F6]/10 text-[#7657F6]">
                      Listed
                    </span>
                  ) : (
                    <span className="text-xs text-[#777777]">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right text-[#777777]">
                  {format(new Date(identity.created_at), "MMM d, yyyy")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}