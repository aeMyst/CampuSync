import api from "@/api/client"
import type { Post, PostOwnerType, PostStatus } from "@/types/post"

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