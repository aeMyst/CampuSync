import type { ReactNode } from "react";

interface ActivityFeedItemProps {
  icon: ReactNode;
  title: string;
  universityName: string;
  timestamp: string;
}

export default function ActivityFeedItem({
  icon,
  title,
  universityName,
  timestamp,
}: ActivityFeedItemProps) {
  return (
    <div className="flex gap-2">
      <div>{icon}</div>
      <div className="flex flex-col">
        <div>{title}</div>
        <div>{universityName}</div>
        <div>{timestamp}</div>
      </div>
    </div>
  );
}
