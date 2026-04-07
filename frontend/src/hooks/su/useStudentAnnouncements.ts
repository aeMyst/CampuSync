import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useSuByUniversity } from "@/hooks/su/useSu";
import { fetchAnnouncementBuckets } from "@/services/suService";
import type { AnnouncementItem } from "@/types/su";

export function useStudentAnnouncements() {
  const { universityId } = useAuth();
  const { data: su } = useSuByUniversity(universityId);
  const suId = su?.id ?? null;

  const { data: buckets, isLoading } = useQuery({
    queryKey: ["announcements", "published", suId],
    queryFn: () => fetchAnnouncementBuckets(suId!),
    enabled: !!suId,
    staleTime: 2 * 60_000,
  });

  const announcements: AnnouncementItem[] = buckets?.published ?? [];

  return { announcements, isLoading: !suId || isLoading, suId };
}
