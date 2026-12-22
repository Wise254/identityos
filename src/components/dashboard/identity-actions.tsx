"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Copy, Archive, MoreHorizontal } from "lucide-react";
import { duplicateIdentity, archiveIdentity } from "@/app/actions/identity";

export function IdentityActions({
  identityId,
  isArchived,
}: {
  identityId: string;
  isArchived: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const handleDuplicate = async () => {
    setLoading(true);
    setError(null);
    const result = await duplicateIdentity(identityId);
    setLoading(false);
    setOpen(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  const handleArchive = async () => {
    setLoading(true);
    setError(null);
    const result = await archiveIdentity(identityId, !isArchived);
    setLoading(false);
    setOpen(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="text-[#777777] hover:text-[#171717] p-1 rounded"
        disabled={loading}
        aria-label="More actions"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 bottom-6 bg-white border border-[#EAEAEA] rounded-lg shadow-lg z-50 min-w-[160px] overflow-hidden">
          <button
            onClick={handleDuplicate}
            disabled={loading}
            className="w-full text-left px-3 py-2 text-sm text-[#171717] hover:bg-[#F8F8F6] flex items-center gap-2"
          >
            <Copy className="w-3.5 h-3.5" />
            {loading ? "..." : "Duplicate"}
          </button>
          <button
            onClick={handleArchive}
            disabled={loading}
            className="w-full text-left px-3 py-2 text-sm text-[#171717] hover:bg-[#F8F8F6] flex items-center gap-2"
          >
            <Archive className="w-3.5 h-3.5" />
            {loading ? "..." : isArchived ? "Restore" : "Archive"}
          </button>
        </div>
      )}

{error && (
        <div className="absolute right-0 bottom-12 bg-[#D94B55] text-white text-xs px-2 py-1 rounded shadow-lg z-50 max-w-[200px]">
          {error}
        </div>
      )}
    </div>
  );
}