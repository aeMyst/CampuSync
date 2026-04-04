import api from "@/api/client"
import type { Tag, CreateTagRequest, PostTagsRequest, PostTagsResponse } from "@/types/tags"

export async function getTags(): Promise<Tag[]> {
  const { data } = await api.get<Tag[]>("/tags")
  return data
}

export async function createTag(body: CreateTagRequest): Promise<Tag> {
  const { data } = await api.post<Tag>("/tags", body)
  return data
}

export async function getPostTags(postId: string): Promise<PostTagsResponse> {
  const { data } = await api.get<PostTagsResponse>(`/posts/${postId}/tags`)
  return data
}

export async function addPostTags(params: { postId: string; body: PostTagsRequest }): Promise<PostTagsResponse> {
  const { data } = await api.post<PostTagsResponse>(`/posts/${params.postId}/tags`, params.body)
  return data
}

export async function removePostTags(params: { postId: string; body: PostTagsRequest }): Promise<PostTagsResponse> {
  const { data } = await api.delete<PostTagsResponse>(`/posts/${params.postId}/tags`, { data: params.body })
  return data
}
