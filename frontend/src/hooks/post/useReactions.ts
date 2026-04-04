import { useQuery} from "@tanstack/react-query"
import { getReactions } from "@/api/post/reactionApi"

export function useReactions(postId: string) {
  return useQuery({
    queryKey: ["reactions", postId],
    queryFn: () => getReactions(postId),
    enabled: !!postId,
  })
}
