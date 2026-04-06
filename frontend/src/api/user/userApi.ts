import api from "@/api/client";
import type {
	ChangePasswordRequest,
	UpdateProfileRequest,
	UpdateProfileResponse,
	UploadAvatarResponse,
	UserMembershipsResponse,
	UserProfile,
} from "@/types/user";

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

export async function changePassword(
	body: ChangePasswordRequest
): Promise<void> {
	await api.patch("/users/me/password", body);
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
