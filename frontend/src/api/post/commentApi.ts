import api from "@/api/client"
import type { Comment } from "@/types/post"

export async function getComments(postId: string): Promise<Comment[]> {
  const { data } = await api.get<Comment[]>(`/posts/${postId}/comments`)
  return data
}