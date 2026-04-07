import { useQuery } from "@tanstack/react-query";
import { getClubMemberGrowth } from "@/api/club/clubApi";

export function useClubMemberGrowth(clubId: string | undefined, days: number) {
  return useQuery({
    queryKey: ["clubs", clubId, "members", "growth", days],
    queryFn: () => getClubMemberGrowth(clubId!, days),
    enabled: !!clubId,
  });
}
