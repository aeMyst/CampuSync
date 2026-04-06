import { useQuery } from "@tanstack/react-query"
import { getPosts, getPostById } from "@/api/post/postApi"
import { PostOwnerType, PostStatus } from "@/types/post"

export function useClubPosts(clubId: string, params?: { status?: PostStatus }) {
  return useQuery({
    queryKey: ["posts", "club", clubId, params],
    queryFn: () => getPosts({ ownerType: PostOwnerType.CLUB, ownerId: clubId, ...params }),
    enabled: !!clubId,
  })
}

export function useSuPosts(suId: string, params?: { status?: PostStatus }) {
  return useQuery({
    queryKey: ["posts", "su", suId, params],
    queryFn: () => getPosts({ ownerType: PostOwnerType.SU, ownerId: suId, ...params }),
    enabled: !!suId,
  })
}

export function usePost(postId: string | null) {
  return useQuery({
    queryKey: ["post", postId],
    queryFn: () => getPostById(postId!),
    enabled: !!postId,
    staleTime: 1000 * 60 * 2,
  });
}