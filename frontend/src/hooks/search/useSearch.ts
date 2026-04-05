import { useQuery } from "@tanstack/react-query";
import { search } from "@/api/search/searchApi";

export function useSearch(q: string) {
  return useQuery({
    queryKey: ["search", q],
    queryFn: () => search(q),
    enabled: q.trim().length >= 2,
    staleTime: 1000 * 30,
  });
}