import api from "@/api/client";
import type { SearchResult } from "@/types/search";

export async function search(q: string): Promise<SearchResult> {
  const { data } = await api.get<SearchResult>("/search", { params: { q } });
  return data;
}