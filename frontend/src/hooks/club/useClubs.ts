import { useQuery } from "@tanstack/react-query";
import { getClubs } from "@/api/club/clubApi";
import type { ApprovalStatus } from "@/types/club";

export function useClubs(params?: { studentUnionId?: string; status?: ApprovalStatus }) {
  return useQuery({
    queryKey: ["clubs", params],
    queryFn: () => getClubs(params),
  });
}
