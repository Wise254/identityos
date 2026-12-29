import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { Mail, Reply, Archive, Trash2, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { MessageActions } from "@/components/dashboard/message-actions";

export const dynamic = "force-dynamic";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; identity?: string; view?: string }>;
}) {
  const params = await searchParams;
  const searchQuery = params.q || "";
  const identityFilter = params.identity || "";
  const view = params.view || "inbox"; // inbox | archived

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get all identities for this user
  const { data: identities } = await supabase
    .from("identities")
    .select("id, full_name, username")
    .eq("user_id", user?.id);

  const identityIds = identities?.map((i) => i.id) || [];

  // Build the query
  let query = supabase
    .from("contact_submissions")
    .select("*")
    .in("identity_id", identityIds)
    .eq("is_archived", view === "archived")
    .order("created_at", { ascending: false });

  if (searchQuery) {
    query = query.or(
      `sender_name.ilike.%${searchQuery}%,sender_email.ilike.%${searchQuery}%,message.ilike.%${searchQuery}%`
    );
  }

  if (identityFilter) {
    query = query.eq("identity_id", identityFilter);
  }

  const { data: messages } = await query;

  // Counts for tabs
  const { count: inboxCount } = await supabase
    .from("contact_submissions")
    .select("*", { count: "exact", head: true })
    .in("identity_id", identityIds)
    .eq("is_archived", false);

  const { count: archivedCount } = await supabase
    .from("contact_submissions")
    .select("*", { count: "exact", head: true })
    .in("identity_id", identityIds)
    .eq("is_archived", true);

  const getIdentityName = (identityId: string) => {
    const identity = identities?.find((i) => i.id === identityId);
    return identity?.full_name || identity?.username || "Unknown";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Inbox</h2>
        <p className="text-[#777777] mt-1">Messages sent to your identities.</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#EAEAEA]">
        <Link
          href="/dashboard/messages"
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            view === "inbox"
              ? "border-[#7657F6] text-[#7657F6]"
              : "border-transparent text-[#777777] hover:text-[#171717]"
          }`}
        >
          Inbox ({inboxCount || 0})
        </Link>
        <Link
          href="/dashboard/messages?view=archived"
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            view === "archived"
              ? "border-[#7657F6] text-[#7657F6]"
              : "border-transparent text-[#777777] hover:text-[#171717]"
          }`}
        >
          Archived ({archivedCount || 0})
        </Link>
      </div>

      {/* Search + filter */}
      <form method="GET" className="flex flex-col sm:flex-row gap-3">
        {view === "archived" && <input type="hidden" name="view" value="archived" />}
        <input
          type="text"
          name="q"
          defaultValue={searchQuery}
          placeholder="Search by name, email, or message..."
          className="flex-1 px-3 py-2 rounded-lg border border-[#EAEAEA] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        />
        <select
          name="identity"
          defaultValue={identityFilter}
          className="px-3 py-2 rounded-lg border border-[#EAEAEA] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        >
          <option value="">All identities</option>
          {identities?.map((i) => (
            <option key={i.id} value={i.id}>
              {i.full_name || i.username}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-6 py-2 bg-[#7657F6] text-white text-sm font-medium rounded-lg hover:bg-[#6344e5]"
        >
          Search
        </button>
      </form>

      {/* Messages */}
      {!messages || messages.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <Mail className="w-12 h-12 text-[#EAEAEA] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#171717]">
            {searchQuery || identityFilter
              ? "No messages match your filters"
              : view === "archived"
              ? "No archived messages"
              : "No messages yet"}
          </h3>
          <p className="text-[#777777] mt-1">
            {searchQuery || identityFilter
              ? "Try different search terms."
              : view === "archived"
              ? "Messages you archive will appear here."
              : "When someone uses the contact form on your public page, it will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`bg-white border rounded-2xl p-6 shadow-sm ${
                msg.is_read ? "border-[#EAEAEA]" : "border-[#7657F6]/30"
              }`}
            >
              <div className="flex justify-between items-start mb-4 gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!msg.is_read && (
                      <span className="w-2 h-2 rounded-full bg-[#7657F6] shrink-0" />
                    )}
                    <h3 className="font-semibold text-[#171717] truncate">{msg.sender_name}</h3>
                  </div>
                  <a href={`mailto:${msg.sender_email}`} className="text-sm text-[#7657F6] hover:underline">
                    {msg.sender_email}
                  </a>
                  <p className="text-xs text-[#777777] mt-1">
                    To: {getIdentityName(msg.identity_id)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-[#777777] bg-[#F8F8F6] px-2 py-1 rounded-md whitespace-nowrap">
                    {format(new Date(msg.created_at), "MMM d, yyyy")}
                  </span>
                  <MessageActions
                    messageId={msg.id}
                    isRead={msg.is_read}
                    isArchived={msg.is_archived}
                  />
                </div>
              </div>

              <p className="text-[#444] text-sm leading-relaxed whitespace-pre-wrap mb-6">
                {msg.message}
              </p>

              <div className="flex justify-end border-t border-[#EAEAEA] pt-4">
                <a
                  href={`mailto:${msg.sender_email}?subject=Re: Your message to ${msg.sender_name}`}
                  className="inline-flex items-center gap-2 bg-[#F8F8F6] hover:bg-[#F0ECFF] text-[#171717] hover:text-[#7657F6] px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-[#EAEAEA]"
                >
                  <Reply className="w-4 h-4" />
                  Reply via Email
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}