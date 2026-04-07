import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  getPostRsvpAttendees,
  getPostRsvpCount,
  getUserRsvps,
  rsvpPost,
  unrsvpPost,
} from "@/api/post/rsvpApi"
import type { RsvpAttendeeDto, RsvpCountResponse } from "@/types/rsvp"

const userRsvpsKey = ["user-rsvps"] as const

export function useUserRsvps() {
  return useQuery<Set<string>, Error>({
    queryKey: userRsvpsKey,
    queryFn: async () => {
      const response = await getUserRsvps()
      return new Set(response.postIds)
    },
  })
}

export function usePostRsvpCount(postId: string | null) {
  return useQuery<RsvpCountResponse, Error>({
    queryKey: ["rsvp-count", postId],
    queryFn: () => getPostRsvpCount(postId!),
    enabled: !!postId,
  })
}

export function useToggleRsvp() {
  const queryClient = useQueryClient()

  return useMutation<
    void,
    Error,
    { postId: string; isCurrentlyRsvped: boolean },
    { previousUserRsvps?: Set<string> }
  >({
    mutationFn: async ({ postId, isCurrentlyRsvped }) => {
      if (isCurrentlyRsvped) {
        await unrsvpPost(postId)
        return
      }
      await rsvpPost(postId)
    },
    onMutate: async ({ postId, isCurrentlyRsvped }) => {
      await queryClient.cancelQueries({ queryKey: userRsvpsKey })

      const previousUserRsvps = queryClient.getQueryData<Set<string>>(userRsvpsKey)
      const next = new Set(previousUserRsvps ?? [])
      if (isCurrentlyRsvped) {
        next.delete(postId)
      } else {
        next.add(postId)
      }
      queryClient.setQueryData(userRsvpsKey, next)

      return { previousUserRsvps }
    },
    onError: (_error, _variables, context) => {
      if (context?.previousUserRsvps) {
        queryClient.setQueryData(userRsvpsKey, context.previousUserRsvps)
      }
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: userRsvpsKey })
      queryClient.invalidateQueries({ queryKey: ["rsvp-count", variables.postId] })
    },
  })
}

export function usePostRsvpAttendees(postId: string | null, enabled: boolean) {
  return useQuery<RsvpAttendeeDto[], Error>({
    queryKey: ["rsvp-attendees", postId],
    queryFn: () => getPostRsvpAttendees(postId!),
    enabled: enabled && !!postId,
  })
}
