import api from "@/api/client";
import type { Post } from "@/types/post";

export async function getFeed(): Promise<Post[]> {
  const { data } = await api.get<Post[]>("/users/me/feed");
  return data;
}