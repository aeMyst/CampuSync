import api from "@/api/client"
import type { PostPhoto } from "@/types/post"

export async function getPostPhotos(postId: string): Promise<PostPhoto[]> {
  const { data } = await api.get<PostPhoto[]>(`/posts/${postId}/photos`)
  return data
}

export async function uploadPostPhoto(postId: string, file: File): Promise<PostPhoto> {
  const formData = new FormData()
  formData.append("file", file)
  const { data } = await api.post<PostPhoto>(`/posts/${postId}/photos`, formData)
  return data
}

export async function deletePostPhoto(postId: string, photoId: string): Promise<void> {
  await api.delete(`/posts/${postId}/photos/${photoId}`)
}

export async function reorderPostPhotos(postId: string, photoIds: string[]): Promise<PostPhoto[]> {
  const { data } = await api.put<PostPhoto[]>(`/posts/${postId}/photos/reorder`, photoIds)
  return data
}