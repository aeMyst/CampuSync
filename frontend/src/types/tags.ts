/** Matches backend TagResponse. */
export interface Tag {
  id: string
  name: string
  slug: string
}

/** POST /api/tags — matches backend CreateTagRequest. */
export interface CreateTagRequest {
  name: string
  slug: string
}

/** POST/DELETE /api/posts/{postId}/tags — matches backend PostTagsRequest. */
export interface PostTagsRequest {
  slugs: string[]
}

/** Response from POST/DELETE/GET /api/posts/{postId}/tags — matches backend PostTagsResponse. */
export interface PostTagsResponse {
  message: string
  tags: Tag[]
}
