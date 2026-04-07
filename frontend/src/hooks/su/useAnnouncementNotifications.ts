import { useCallback, useMemo, useState } from "react";
import type { AnnouncementItem } from "@/types/su";

const STORAGE_KEY = "lastViewedAnnouncementsAt";

export function useAnnouncementNotifications(announcements: AnnouncementItem[]) {
  const [lastViewedAt, setLastViewedAt] = useState<string | null>(
    () => localStorage.getItem(STORAGE_KEY),
  );

  const unreadCount = useMemo(() => {
    const now = new Date();
    return announcements.filter((a) => {
      const announceDate = new Date(a.announceAt);
      if (announceDate > now) return false;
      if (!lastViewedAt) return true;
      return announceDate > new Date(lastViewedAt);
    }).length;
  }, [announcements, lastViewedAt]);

  const markAllRead = useCallback(() => {
    const now = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, now);
    setLastViewedAt(now);
  }, []);

  return { unreadCount, markAllRead };
}
