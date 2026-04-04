import { useCallback, useState } from "react";
import type { FormEvent } from "react";

import { getApiErrorMessage } from "@/lib/apiErrorMessage";

/** New password must be at least this many characters (after trim). */
export const MIN_NEW_PASSWORD_LENGTH = 8;

export type PasswordSubmitPayload = {
  currentPassword: string;
  newPassword: string;
};

export type UsePasswordFormOptions = {
  onValidSubmit?: (payload: PasswordSubmitPayload) => Promise<void>;
};

export type UsePasswordFormResult = {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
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

  return { ok: true, currentTrimmed: cur, newTrimmed: next };
}

function resetPasswordFields(
  setCurrent: (v: string) => void,
  setNew: (v: string) => void,
  setConfirm: (v: string) => void,
) {
  setCurrent("");
  setNew("");
  setConfirm("");
}

export function usePasswordForm(
  options?: UsePasswordFormOptions,
): UsePasswordFormResult {
  const onValidSubmit = options?.onValidSubmit;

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

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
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

      if (onValidSubmit) {
        try {
          await onValidSubmit({
            currentPassword: result.currentTrimmed,
            newPassword: result.newTrimmed,
          });
          resetPasswordFields(
            setCurrentPasswordState,
            setNewPasswordState,
            setConfirmNewPasswordState,
          );
        } catch (err) {
          setSubmitError(getApiErrorMessage(err));
        }
        return;
      }

      resetPasswordFields(
        setCurrentPasswordState,
        setNewPasswordState,
        setConfirmNewPasswordState,
      );
    },
    [currentPassword, newPassword, confirmNewPassword, onValidSubmit],
  );

  return {
    currentPassword,
    newPassword,
    confirmNewPassword,
    submitError,
    setCurrentPassword,
    setNewPassword,
    setConfirmNewPassword,
    handleSubmit,
  };
}
