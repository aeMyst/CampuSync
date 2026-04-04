import api from "@/api/client"
import type { ReactionSummary } from "@/types/post"

export async function getReactions(postId: string): Promise<ReactionSummary[]> {
  const { data } = await api.get<ReactionSummary[]>(`/posts/${postId}/reactions`)
  return data
}