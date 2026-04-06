import { useQuery } from "@tanstack/react-query";
import { getSuByUniversity } from "@/api/su/suApi";

export function useSuByUniversity(universityId: string | null | undefined) {
  return useQuery({
    queryKey: ["su", "by-university", universityId],
    queryFn: () => getSuByUniversity(universityId!),
    enabled: !!universityId,
    staleTime: 5 * 60_000,
  });
}
