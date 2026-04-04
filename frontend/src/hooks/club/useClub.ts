import { useQuery } from "@tanstack/react-query";
import { getClub } from "@/api/club/clubApi";

export function useClub(id: string | undefined) {
  return useQuery({
    queryKey: ["clubs", id],
    queryFn: () => getClub(id!),
    enabled: !!id,
  });
}
