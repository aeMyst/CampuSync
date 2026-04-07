import api from "@/api/client";
import type { AddClubMemberRequest, AddClubMemberResponse, ApprovalStatus, ApproveClubResponse, Club, ClubFollowersResponse, ClubMemberGrowthResponse, ClubMemberResponse, CreateClubRequest, CreateClubResponse, DenyClubRequest, DenyClubResponse, RemoveClubMemberResponse, TransferPresidentRequest, TransferPresidentResponse, UpdateClubLinksRequest, UpdateClubMemberRoleRequest, UpdateClubMemberRoleResponse } from "@/types/club";
import type { PostTagsResponse } from "@/types/tags";

export async function getClubs(params?: { universityId?: string; studentUnionId?: string; status?: ApprovalStatus }): Promise<Club[]> {
  const { data } = await api.get<Club[]>("/clubs", { params });
  return data;
}

export async function getClub(id: string): Promise<Club> {
  const { data } = await api.get<Club>(`/clubs/${id}`);
  return data;
}

export async function createClub(body: CreateClubRequest): Promise<CreateClubResponse> {
  const { data } = await api.post<CreateClubResponse>("/clubs", body);
  return data;
}

export async function approveClub(id: string): Promise<ApproveClubResponse> {
  const { data } = await api.patch<ApproveClubResponse>(`/clubs/${id}/approve`);
  return data;
}

export async function denyClub(id: string, body: DenyClubRequest): Promise<DenyClubResponse> {
  const { data } = await api.patch<DenyClubResponse>(`/clubs/${id}/deny`, body);
  return data;
}

export async function transferPresident(id: string, body: TransferPresidentRequest): Promise<TransferPresidentResponse> {
  const { data } = await api.post<TransferPresidentResponse>(`/clubs/${id}/transfer-president`, body);
  return data;
}

export async function addClubMember(id: string, body: AddClubMemberRequest): Promise<AddClubMemberResponse> {
  const { data } = await api.post<AddClubMemberResponse>(`/clubs/${id}/members`, body);
  return data;
}

export async function removeClubMember(id: string, userId: string): Promise<RemoveClubMemberResponse> {
  const { data } = await api.delete<RemoveClubMemberResponse>(`/clubs/${id}/members/${userId}`);
  return data;
}

export async function updateClubLinks(id: string, body: UpdateClubLinksRequest): Promise<Club> {
  const { data } = await api.patch<Club>(`/clubs/${id}/links`, body);
  return data;
}

export async function updateClubMemberRole(clubId: string, userId: string, body: UpdateClubMemberRoleRequest): Promise<UpdateClubMemberRoleResponse> {
  const { data } = await api.patch<UpdateClubMemberRoleResponse>(`/clubs/${clubId}/members/${userId}`, body);
  return data;
}

export async function getClubMembers(id: string): Promise<ClubMemberResponse[]> {
  const { data } = await api.get<ClubMemberResponse[]>(`/clubs/${id}/allmembers`);
  return data;
}

export async function getClubMemberGrowth(clubId: string, days: number): Promise<ClubMemberGrowthResponse> {
  const { data } = await api.get<ClubMemberGrowthResponse>(`/clubs/${clubId}/members/growth`, { params: { days } });
  return data;
}

export async function uploadClubLogo(clubId: string, file: File): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);
  await api.post(`/clubs/${clubId}/logo`, formData);
}

// Backend converts the upload to JPEG regardless of the input format,
// so the caller doesn't need to validate the file type on the frontend.
export async function uploadClubBanner(clubId: string, file: File): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);
  await api.post(`/clubs/${clubId}/banner`, formData);
}

export async function addClubTags(clubId: string, slugs: string[]): Promise<PostTagsResponse> {
  const { data } = await api.post<PostTagsResponse>(`/clubs/${clubId}/tags`, { slugs });
  return data;
}

export async function getClubTags(clubId: string): Promise<PostTagsResponse> {
  const { data } = await api.get<PostTagsResponse>(`/clubs/${clubId}/tags`);
  return data;
}

export async function getClubById(clubId: string): Promise<Club> {
  const { data } = await api.get<Club>(`/clubs/${clubId}`);
  return data;
}

export async function followClub(clubId: string): Promise<ClubFollowersResponse> {
  const { data } = await api.post<ClubFollowersResponse>(`/clubs/${clubId}/follow`);
  return data;
}

export async function unfollowClub(clubId: string): Promise<ClubFollowersResponse> {
  const { data } = await api.delete<ClubFollowersResponse>(`/clubs/${clubId}/follow`);
  return data;
}
