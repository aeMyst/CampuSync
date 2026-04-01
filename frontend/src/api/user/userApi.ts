import api from "../client";
import type {
  UpdateProfileRequest,
  UpdateProfileResponse,
  UserMembershipsResponse,
  UserProfile,
} from "../../types/user";

/** PUT /api/users/me/avatar — backend returns a map with avatarUrl */
export interface UploadAvatarResponse {
  avatarUrl: string;
}

export async function getMe(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>("/users/me");
  return data;
}

export async function updateProfile(
  body: UpdateProfileRequest
): Promise<UpdateProfileResponse> {
  const { data } = await api.patch<UpdateProfileResponse>("/users/me", body);
  return data;
}

export async function uploadAvatar(file: File): Promise<UploadAvatarResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.put<UploadAvatarResponse>(
    "/users/me/avatar",
    formData
  );
  return data;
}

export async function deleteAvatar(): Promise<void> {
  await api.delete("/users/me/avatar");
}

export async function getMemberships(): Promise<UserMembershipsResponse> {
  const { data } = await api.get<UserMembershipsResponse>(
    "/users/me/memberships"
  );
  return data;
}
