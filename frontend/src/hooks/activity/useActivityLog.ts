import { useQuery } from "@tanstack/react-query";
import { getActivityLog } from "@/api/activity/activityApi";
import type { ActivityLogPage, ActivityType } from "@/types/activity";

export function useActivityLog(page: number, size: number, type?: ActivityType) {
  return useQuery<ActivityLogPage>({
    // Include page/size/type in the key so each unique combination is cached separately.
    queryKey: ["activityLog", page, size, type ?? null],
    queryFn: () => getActivityLog(page, size, type),
    // Poll every 30 s so the feed stays current when actions happen in other tabs or
    // by other admins — the backend writes log entries synchronously in the service layer.
    refetchInterval: 30_000,
    // Also refetch immediately when the admin returns to the window after being away.
    refetchOnWindowFocus: true,
  });
}
