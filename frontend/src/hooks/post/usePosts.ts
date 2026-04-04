import { useQuery } from "@tanstack/react-query"
import { getPosts } from "@/api/post/postApi"
import { PostOwnerType, PostStatus } from "@/types/post"

export function useClubPosts(clubId: string, params?: { status?: PostStatus }) {
  return useQuery({
    queryKey: ["posts", "club", clubId, params],
    queryFn: () => getPosts({ ownerType: PostOwnerType.CLUB, ownerId: clubId, ...params }),
    enabled: !!clubId,
  })
}