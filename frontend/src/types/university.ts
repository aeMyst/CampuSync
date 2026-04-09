export type UniversityApprovalStatus = "PENDING" | "APPROVED" | "DENIED";

/** Body for POST /api/universities/initiate-request */
export interface UniversityRequest {
  universityName: string;
  universityEmail: string;
  color: string;
}

/** Response from POST /api/universities/initiate-request */
export interface UniversityVerificationResponse {
  verificationId: string;
}

/** Response from POST /api/universities/verify-email */
export interface UniversityRequestResponse {
  id: string;
  universityName: string;
  emailDomain: string;
  approvalStatus: UniversityApprovalStatus;
  requestedUserId: string;
}

/** Response from POST /api/universities/resend-otp */
export interface ResendOtpResponse {
  verificationId: string;
  message: string;
}

/** Item in GET /api/universities (admin) */
export interface UniversityListItem {
  id: string;
  universityName: string;
  emailDomain: string;
  approvalStatus: UniversityApprovalStatus;
  requestedUserId: string;
  requestedUserEmail: string | null;
  approvedBy: string | null;
  denyReason: string | null;
  color: string;
  requestedAt: string | null;
}

/** Response from GET /api/universities/my-request */
export interface MyUniversityRequest {
  universityId: string;
  universityName: string;
  approvalStatus: UniversityApprovalStatus;
  denyReason: string | null;
  color: string;
}

/** Item in GET /api/universities/approved (public) */
export type PublicUniversity = {
  id: string;
  universityName: string;
  emailDomain: string;
  color: string;
};
