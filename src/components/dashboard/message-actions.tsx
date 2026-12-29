"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, Archive, ArchiveRestore, Trash2, MoreHorizontal } from "lucide-react";
import { toggleMessageRead, archiveMessage, deleteMessage } from "@/app/actions/messages";

export function MessageActions({
  messageId,
  isRead,
  isArchived,
}: {
  messageId: string;
  isRead: boolean;
  isArchived: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleToggleRead = async () => {
    setLoading(true);
    await toggleMessageRead(messageId, !isRead);
    setLoading(false);
    setOpen(false);
    router.refresh();
  };

  const handleArchive = async () => {
    setLoading(true);
    await archiveMessage(messageId, !isArchived);
    setLoading(false);
    setOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!confirm("Delete this message permanently? This cannot be undone.")) return;
    setLoading(true);
    await deleteMessage(messageId);
    setLoading(false);
    setOpen(false);
    router.refresh();
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className="text-[#777777] hover:text-[#171717] p-1 rounded"
        aria-label="Message actions"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 bottom-6 bg-white border border-[#EAEAEA] rounded-lg shadow-lg z-50 min-w-[160px] overflow-hidden">
          <button
            onClick={handleToggleRead}
            disabled={loading}
            className="w-full text-left px-3 py-2 text-sm text-[#171717] hover:bg-[#F8F8F6] flex items-center gap-2"
          >
            {isRead ? (
              <>
                <Circle className="w-3.5 h-3.5" /> Mark unread
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark read
              </>
            )}
          </button>
          <button
            onClick={handleArchive}
            disabled={loading}
            className="w-full text-left px-3 py-2 text-sm text-[#171717] hover:bg-[#F8F8F6] flex items-center gap-2"
          >
            {isArchived ? (
              <>
                <ArchiveRestore className="w-3.5 h-3.5" /> Unarchive
              </>
            ) : (
              <>
                <Archive className="w-3.5 h-3.5" /> Archive
              </>
            )}
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="w-full text-left px-3 py-2 text-sm text-[#D94B55] hover:bg-red-50 flex items-center gap-2"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}