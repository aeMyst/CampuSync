import { useMutation } from "@tanstack/react-query";

import { forgotPassword, login, register, resendRegistrationOtp, resetPassword, verifyRegistrationEmail } from "@/api/auth/authApi";
import { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import type { ForgotPasswordRequest, ForgotPasswordResponse, LoginUserRequest, LoginUserResponse, RegisterUserRequest, RegisterUserResponse, ResendRegistrationOtpRequest, ResendRegistrationOtpResponse, ResetPasswordRequest, ResetPasswordResponse, VerifyRegistrationEmailRequest, VerifyRegistrationEmailResponse } from "@/types/auth";

export function useLoginMutation() {
  return useMutation<LoginUserResponse, Error, LoginUserRequest>({
    mutationKey: ["auth", "login"],
    mutationFn: login,
    onSuccess: (data) => {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
    },
  });
}

export function useRegisterMutation() {
  return useMutation<RegisterUserResponse, Error, RegisterUserRequest>({
    mutationKey: ["auth", "register"],
    mutationFn: register,
  });
}

export function useVerifyRegistrationEmailMutation() {
  return useMutation<VerifyRegistrationEmailResponse, Error, VerifyRegistrationEmailRequest>({
    mutationKey: ["auth", "verify-email"],
    mutationFn: verifyRegistrationEmail,
    onSuccess: (data) => {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
    },
  });
}

export function useResendRegistrationOtpMutation() {
  return useMutation<ResendRegistrationOtpResponse, Error, ResendRegistrationOtpRequest>({
    mutationKey: ["auth", "resend-otp"],
    mutationFn: resendRegistrationOtp,
  });
}

export function useForgotPasswordMutation() {
  return useMutation<ForgotPasswordResponse, Error, ForgotPasswordRequest>({
    mutationKey: ["auth", "forgot-password"],
    mutationFn: forgotPassword,
    // No onSuccess side-effect: the page transitions to a success state via
    // component-local state, not a navigation, so no token or redirect is needed.
  });
}

export function useResetPasswordMutation() {
  return useMutation<ResetPasswordResponse, Error, ResetPasswordRequest>({
    mutationKey: ["auth", "reset-password"],
    mutationFn: resetPassword,
    // No automatic login after reset: the user is redirected to /login and
    // must authenticate with their new credentials to receive a JWT.
  });
}
