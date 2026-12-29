"use client";

import { useRouter } from "next/navigation";
import { reorderProjects } from "@/app/actions/portfolio";

export function PortfolioReorderButtons({
  projectId,
  orderedIds,
  index,
}: {
  projectId: string;
  orderedIds: string[];
  index: number;
}) {
  const router = useRouter();

  const move = async (direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= orderedIds.length) return;

    const reordered = [...orderedIds];
    [reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]];

    await reorderProjects(reordered);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        onClick={() => move("up")}
        disabled={index === 0}
        className="text-[#777777] hover:text-[#171717] disabled:opacity-30 text-[10px] leading-none px-1"
        aria-label="Move up"
      >
        ▲
      </button>
      <button
        type="button"
        onClick={() => move("down")}
        disabled={index === orderedIds.length - 1}
        className="text-[#777777] hover:text-[#171717] disabled:opacity-30 text-[10px] leading-none px-1"
        aria-label="Move down"
      >
        ▼
      </button>
    </div>
  );
}