import { useCallback, useMemo, useState } from "react";
import type { FormEvent } from "react";

/** New password must be at least this many characters (after trim). */
export const MIN_NEW_PASSWORD_LENGTH = 8;

export type UsePasswordFormResult = {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
  passwordValid: boolean;
  submitError: string | null;
  setCurrentPassword: (value: string) => void;
  setNewPassword: (value: string) => void;
  setConfirmNewPassword: (value: string) => void;
  handleSubmit: (event: FormEvent) => void;
};

function validatePasswordForm(
  currentPassword: string,
  newPassword: string,
  confirmNewPassword: string,
): { ok: true; currentTrimmed: string; newTrimmed: string } | { ok: false; message: string } {
  const cur = currentPassword.trim();
  const next = newPassword.trim();
  const confirm = confirmNewPassword.trim();

  if (cur.length === 0 || next.length === 0 || confirm.length === 0) {
    return {
      ok: false,
      message: "All fields are required.",
    };
  }

  if (next.length < MIN_NEW_PASSWORD_LENGTH) {
    return {
      ok: false,
      message: `Password must be at least ${MIN_NEW_PASSWORD_LENGTH} characters.`,
    };
  }

  if (next !== confirm) {
    return {
      ok: false,
      message: "New passwords do not match.",
    };
  }

  // Whether `cur` matches the account password must be verified by the API (server-side only).
  return { ok: true, currentTrimmed: cur, newTrimmed: next };
}

export function usePasswordForm(): UsePasswordFormResult {
  const [currentPassword, setCurrentPasswordState] = useState("");
  const [newPassword, setNewPasswordState] = useState("");
  const [confirmNewPassword, setConfirmNewPasswordState] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const clearSubmitError = useCallback(() => {
    setSubmitError(null);
  }, []);

  const setCurrentPassword = useCallback(
    (value: string) => {
      setCurrentPasswordState(value);
      clearSubmitError();
    },
    [clearSubmitError],
  );

  const setNewPassword = useCallback(
    (value: string) => {
      setNewPasswordState(value);
      clearSubmitError();
    },
    [clearSubmitError],
  );

  const setConfirmNewPassword = useCallback(
    (value: string) => {
      setConfirmNewPasswordState(value);
      clearSubmitError();
    },
    [clearSubmitError],
  );

  const passwordValid = useMemo(() => {
    const result = validatePasswordForm(
      currentPassword,
      newPassword,
      confirmNewPassword,
    );
    return result.ok;
  }, [currentPassword, newPassword, confirmNewPassword]);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();
      const result = validatePasswordForm(
        currentPassword,
        newPassword,
        confirmNewPassword,
      );
      if (!result.ok) {
        setSubmitError(result.message);
        return;
      }

      setSubmitError(null);

      // TODO: POST /api/users/me/password (or auth change-password) with trimmed fields, e.g. { currentPassword: result.currentTrimmed, newPassword: result.newTrimmed }
      // TODO: Backend must verify `currentPassword` matches the authenticated user's stored password; reject with 401/403 if it does not - map that response to setSubmitError("Current password is incorrect.") (or API message) and return without clearing fields
      // TODO: On success response only, clear the form (move the three setState lines below into that success branch when the API exists)

      setCurrentPasswordState("");
      setNewPasswordState("");
      setConfirmNewPasswordState("");
    },
    [currentPassword, newPassword, confirmNewPassword],
  );

  return {
    currentPassword,
    newPassword,
    confirmNewPassword,
    passwordValid,
    submitError,
    setCurrentPassword,
    setNewPassword,
    setConfirmNewPassword,
    handleSubmit,
  };
}
