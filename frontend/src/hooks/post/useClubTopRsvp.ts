import { useQuery } from "@tanstack/react-query"
import { getClubTopRsvp } from "@/api/post/rsvpApi"
import type { TopRsvpPost } from "@/types/rsvp"

export function useClubTopRsvp(clubId: string | null) {
  return useQuery<TopRsvpPost[], Error>({
    queryKey: ["club-top-rsvp", clubId],
    queryFn: () => getClubTopRsvp(clubId!),
    enabled: !!clubId,
  })
}
