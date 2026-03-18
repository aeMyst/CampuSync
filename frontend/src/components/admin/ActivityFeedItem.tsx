import type { ReactNode } from "react";

interface ActivityFeedItemProps {
  icon: ReactNode;
  title: string;
  universityName: string;
  timestamp: string;
}

function getIconCircleClass(title: string): string {
  if (title === "University Approved") return "bg-green-500 text-white";
  if (title === "University Declined") return "bg-red-500 text-white";
  if (title === "New Request Submitted") return "bg-amber-500 text-white";
  if (title === "Domain Deactivated") return "bg-blue-700 text-white";
  return "bg-gray-400 text-white";
}

export default function ActivityFeedItem({
  icon,
  title,
  universityName,
  timestamp,
}: ActivityFeedItemProps) {
  return (
    <div className="flex gap-3 rounded-lg border border-gray-200 bg-[var(--color-light-gray)] p-4 transition-colors hover:bg-gray-100">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full [&>svg]:h-5 [&>svg]:w-5 ${getIconCircleClass(title)}`}
      >
        {icon}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="font-bold text-gray-900">{title}</div>
        <div className="text-sm text-gray-600">{universityName}</div>
        <div className="text-xs text-gray-500">{timestamp}</div>
      </div>
    </div>
  );
}
