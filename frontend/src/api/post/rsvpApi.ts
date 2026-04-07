import api from "@/api/client"
import type {
  RsvpAttendeeDto,
  RsvpCountResponse,
  TopRsvpPost,
  UserRsvpsResponse,
} from "@/types/rsvp"

export async function rsvpPost(postId: string): Promise<void> {
  await api.post(`/posts/${postId}/rsvp`)
}

export async function unrsvpPost(postId: string): Promise<void> {
  await api.delete(`/posts/${postId}/rsvp`)
}

export async function getPostRsvpCount(postId: string): Promise<RsvpCountResponse> {
  const { data } = await api.get<RsvpCountResponse>(`/posts/${postId}/rsvp/count`)
  return data
}

export async function getUserRsvps(): Promise<UserRsvpsResponse> {
  const { data } = await api.get<UserRsvpsResponse>("/users/me/rsvps")
  return data
}

export async function getPostRsvpAttendees(postId: string): Promise<RsvpAttendeeDto[]> {
  const { data } = await api.get<RsvpAttendeeDto[]>(`/posts/${postId}/rsvp/attendees`)
  return data
}

export async function getClubTopRsvp(clubId: string): Promise<TopRsvpPost[]> {
  const { data } = await api.get<TopRsvpPost[]>(`/clubs/${clubId}/posts/top-rsvp`)
  return data
}
