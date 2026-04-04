import api from "@/api/client"
import type { ReactionSummary, AddReactionRequest } from "@/types/post"

export async function getReactions(postId: string): Promise<ReactionSummary[]> {
  const { data } = await api.get<ReactionSummary[]>(`/posts/${postId}/reactions`)
  return data
}

export async function addReaction(
  postId: string,
  body: AddReactionRequest
): Promise<ReactionSummary[]> {
  const { data } = await api.post<ReactionSummary[]>(`/posts/${postId}/reactions`, body)
  return data
}

export async function removeReaction(postId: string, emoji: string): Promise<void> {
  await api.delete(`/posts/${postId}/reactions`, { params: { emoji } })
}