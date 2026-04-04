import api from "@/api/client"
import type { Post, CreatePostRequest, PostOwnerType, PostStatus } from "@/types/post"

function getOwnerPrefix(ownerType: PostOwnerType): string {
  return ownerType === "CLUB" ? "clubs" : "su"
}

export async function getPosts(params: {
  ownerType: PostOwnerType
  ownerId: string
  status?: PostStatus
}): Promise<Post[]> {
  const { ownerType, ownerId, status } = params
  const { data } = await api.get<Post[]>(`/${getOwnerPrefix(ownerType)}/${ownerId}/posts`, {
    params: status ? { status } : undefined,
  })
  return data
}

export async function createPost(params: {
  ownerType: PostOwnerType
  ownerId: string
  body: CreatePostRequest
}): Promise<Post> {
  const { ownerType, ownerId, body } = params
  const { data } = await api.post<Post>(`/${getOwnerPrefix(ownerType)}/${ownerId}/posts`, body)
  return data
}

