import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { Mail, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get all identities for this user
  const { data: identities } = await supabase
    .from("identities")
    .select("id")
    .eq("user_id", user?.id);

  const identityIds = identities?.map(i => i.id) || [];

  // Fetch contact submissions for these identities
  const { data: messages } = await supabase
    .from("contact_submissions")
    .select("*")
    .in("identity_id", identityIds)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Inbox</h2>
        <p className="text-[#777777] mt-1">Messages sent to your identities.</p>
      </div>

      {!messages || messages.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <Mail className="w-12 h-12 text-[#EAEAEA] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#171717]">No messages yet</h3>
          <p className="text-[#777777] mt-1">
            When someone uses the contact form on your public page, it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="bg-white border border-[#EAEAEA] rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-[#171717]">{msg.sender_name}</h3>
                  <a href={`mailto:${msg.sender_email}`} className="text-sm text-[#7657F6] hover:underline">
                    {msg.sender_email}
                  </a>
                </div>
                <span className="text-xs text-[#777777] bg-[#F8F8F6] px-2 py-1 rounded-md">
                  {format(new Date(msg.created_at), "MMM d, yyyy")}
                </span>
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