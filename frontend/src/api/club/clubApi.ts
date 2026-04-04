import api from "@/api/client";
  ApprovalStatus,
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

