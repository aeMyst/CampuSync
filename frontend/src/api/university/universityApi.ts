import api from "@/api/client";
import type { MyUniversityRequest, PublicUniversity, ResendOtpResponse, UniversityListItem, UniversityApprovalStatus, UniversityRequest, UniversityRequestResponse, UniversityVerificationResponse } from "@/types/university";

// Three-step university registration flow:
//   1. initiateUniversityRequest  — sends OTP to the provided email, returns a verificationId
//   2. verifyUniversityEmail       — submits the OTP; creates the university + user account on success
//   3. resendUniversityOtp         — rotates the OTP (subject to a 60s cooldown)

export async function initiateUniversityRequest(body: UniversityRequest): Promise<UniversityVerificationResponse> {
  const { data } = await api.post<UniversityVerificationResponse>("/universities/initiate-request", body);
  return data;
}

export async function verifyUniversityEmail(body: { verificationId: string; otpCode: string }): Promise<UniversityRequestResponse> {
  const { data } = await api.post<UniversityRequestResponse>("/universities/verify-email", body);
  return data;
}

export async function resendUniversityOtp(body: { verificationId: string }): Promise<ResendOtpResponse> {
  const { data } = await api.post<ResendOtpResponse>("/universities/resend-otp", body);
  return data;
}

export async function getMyUniversityRequest(): Promise<MyUniversityRequest> {
  const { data } = await api.get<MyUniversityRequest>("/universities/my-request");
  return data;
}

export async function getUniversities(status?: UniversityApprovalStatus): Promise<UniversityListItem[]> {
  const params = status ? { status } : {};
  const { data } = await api.get<UniversityListItem[]>("/universities", { params });
  return data;
}

export async function getApprovedUniversities(): Promise<PublicUniversity[]> {
  const { data } = await api.get<PublicUniversity[]>("/universities/approved");
  return data;
}

export async function approveUniversity(id: string): Promise<void> {
  await api.patch(`/universities/${id}/approve`);
}

export async function denyUniversity(id: string, denyReason: string): Promise<void> {
  await api.patch(`/universities/${id}/deny`, { denyReason });
}

export async function updateUniversity(id: string, body: { universityName?: string; color?: string }): Promise<UniversityListItem> {
  const { data } = await api.patch<UniversityListItem>(`/universities/${id}`, body);
  return data;
}
