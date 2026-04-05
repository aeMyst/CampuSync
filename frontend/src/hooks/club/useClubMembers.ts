import { useQuery } from "@tanstack/react-query";
import { getClubMembers } from "@/api/club/clubApi";

export function useClubMembers(clubId: string | undefined) {
  return useQuery({
    queryKey: ["clubs", clubId, "members"],
    queryFn: () => getClubMembers(clubId!),
    enabled: !!clubId,
  });
}
