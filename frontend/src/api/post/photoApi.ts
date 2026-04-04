import api from "@/api/client"
import type { PostPhoto } from "@/types/post"

export async function getPostPhotos(postId: string): Promise<PostPhoto[]> {
  const { data } = await api.get<PostPhoto[]>(`/posts/${postId}/photos`)
  return data
}