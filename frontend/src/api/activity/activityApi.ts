import api from "@/api/client";
import type { ActivityLog, ActivityLogPage, ActivityType } from "@/types/activity";

export async function getActivityLog(
  page: number,
  size: number,
  type?: ActivityType,
): Promise<ActivityLogPage> {
  const params: Record<string, string | number> = { page, size };
  // Only include the type param when filtering — omitting it returns all types.
  if (type) {
    params.type = type;
  }
  const response = await api.get<ActivityLogPage>("/admin/activity", { params });
  return response.data;
}

export type { ActivityLog, ActivityLogPage, ActivityType };
