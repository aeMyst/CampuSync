import type { ClubMembershipRole } from "./club";

// PATCH /api/users/me - firstName / lastName form fields on student settings
export interface ProfileSettingsFormFields {
  firstName: string;
  lastName: string;
}

// POST /api/users/me/password - change-password form fields
export interface PasswordChangeFormFields {
  currentPassword: string;
  newPassword: string;
  // Must match newPassword before submit
  confirmNewPassword: string;
}

// GET /api/users/me/memberships - exec club row for settings UI (subset of clubMemberships, president/exec only)
export interface ConnectedExecClub {
  clubId: string;
  clubName: string;
  logoUrl?: string;
  role: Extract<ClubMembershipRole, "CLUB_PRESIDENT" | "CLUB_EXEC">;
}
