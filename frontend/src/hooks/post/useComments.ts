import { useQuery } from "@tanstack/react-query"
import { getComments } from "@/api/post/commentApi"

export function useComments(postId: string) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId),
    enabled: !!postId,
  })
}
