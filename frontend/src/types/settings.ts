/** Section titles on the student settings page (used by SettingsSection). */
export type SettingsSectionTitle = "Profile" | "Account";

// PATCH /api/users/me - firstName / lastName form fields on student settings
export interface ProfileSettingsFormFields {
  firstName: string;
  lastName: string;
}

// PATCH /api/users/me/password — change-password form fields
export interface PasswordChangeFormFields {
  currentPassword: string;
  newPassword: string;
  // Must match newPassword before submit
  confirmNewPassword: string;
}
