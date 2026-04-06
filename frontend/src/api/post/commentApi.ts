import api from "@/api/client"
import type { Comment, CreateCommentRequest } from "@/types/post"

export async function getComments(postId: string): Promise<Comment[]> {
  const { data } = await api.get<Comment[]>(`/posts/${postId}/comments`)
  return data
}

export async function createComment(
  postId: string,
  body: CreateCommentRequest
): Promise<Comment> {
  const { data } = await api.post<Comment>(`/posts/${postId}/comments`, body)
  return data
}

export async function deleteComment(postId: string, commentId: string): Promise<void> {
  await api.delete(`/posts/${postId}/comments/${commentId}`)
}