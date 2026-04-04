import api from "@/api/client";
  ApprovalStatus,
  Club,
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

