import type { Club } from "@/types/club";
import type { Post } from "@/types/post";

export interface SearchResult {
  clubs: Club[];
  posts: Post[];
}