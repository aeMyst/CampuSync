import api from "@/api/client";

export interface SuResponse {
  id: string;
  name: string;
  universityId: string;
  status: string;
  primaryEmail: string | null;
  contactEmail: string | null;
  discordUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  externalUrl: string | null;
}

export async function getSuByUniversity(universityId: string): Promise<SuResponse | null> {
  try {
    const { data } = await api.get<SuResponse>("/su", { params: { universityId } });
    return data;
  } catch {
    return null;
  }
}
