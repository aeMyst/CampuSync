import type { ReactNode } from "react";
import type { ActivityType } from "@/types/activity";

interface ActivityFeedItemProps {
  icon: ReactNode;
  activityType: ActivityType;
  title: string;
  // Primary descriptor — always the name of the entity that was acted on.
  subtitle: string;
  // Secondary context shown in a lighter colour. Used to display the parent university
  // when the target is a club or SU (i.e. when targetName !== universityName).
  detail?: string;
  timestamp: string;
}

// Colour-codes the icon circle by outcome: green = approved, red = denied,
// amber = pending/requested, blue = creation events.
function getIconCircleClass(activityType: ActivityType): string {
  switch (activityType) {
    case "UNIVERSITY_APPROVED":
    case "CLUB_APPROVED":
      return "bg-green-500 text-white";
    case "UNIVERSITY_DENIED":
    case "CLUB_DENIED":
      return "bg-red-500 text-white";
    case "UNIVERSITY_REQUESTED":
    case "CLUB_REQUESTED":
      return "bg-pending text-white";
    case "STUDENT_UNION_CREATED":
      return "bg-blue-600 text-white";
    default:
      return "bg-gray-400 text-white";
  }
}

export default function ActivityFeedItem({
  icon,
  activityType,
  title,
  subtitle,
  detail,
  timestamp,
}: ActivityFeedItemProps) {
  return (
    <div className="flex gap-2.5 rounded-lg border border-gray-200 bg-[var(--color-light-gray)] p-3 transition-colors hover:bg-gray-100">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full [&>svg]:h-4 [&>svg]:w-4 ${getIconCircleClass(activityType)}`}
      >
        {icon}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="text-sm font-bold text-gray-900">{title}</div>
        <div className="text-xs text-gray-600">{subtitle}</div>
        {detail && <div className="text-xs text-gray-400">{detail}</div>}
        <div className="text-[11px] text-gray-500">{timestamp}</div>
      </div>
    </div>
  );
}
