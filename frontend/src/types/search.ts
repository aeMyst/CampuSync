import type { ClubResponseDto } from "@/types/club";
import type { Post } from "@/types/post";

export interface SearchResult {
  clubs: ClubResponseDto[];
  posts: Post[];
}