import { useQuery } from "@tanstack/react-query";
import { getFeed } from "@/api/post/feedApi";

export function useFeed() {
  return useQuery({
    queryKey: ["feed"],
    queryFn: getFeed,
    staleTime: 1000 * 60 * 2,
  });
}