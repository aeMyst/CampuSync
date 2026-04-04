import api from "@/api/client";
import type {
  AddClubMemberRequest,
  AddClubMemberResponse,
  ApprovalStatus,
  ApproveClubResponse,
  Club,
  CreateClubRequest,
  CreateClubResponse,
export async function getClubs(params?: {
  studentUnionId?: string;
  status?: ApprovalStatus;
}): Promise<Club[]> {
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

