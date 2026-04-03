import { useMutation } from "@tanstack/react-query";

import {
	login,
	register,
	resendRegistrationOtp,
	verifyRegistrationEmail,
} from "@/api/auth/authApi";
import { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import type {
	LoginUserRequest,
	LoginUserResponse,
	RegisterUserRequest,
	RegisterUserResponse,
	ResendRegistrationOtpRequest,
	ResendRegistrationOtpResponse,
	VerifyRegistrationEmailRequest,
	VerifyRegistrationEmailResponse,
} from "@/types/auth";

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
	return useMutation<
		VerifyRegistrationEmailResponse,
		Error,
		VerifyRegistrationEmailRequest
	>({
		mutationKey: ["auth", "verify-email"],
		mutationFn: verifyRegistrationEmail,
		onSuccess: (data) => {
			localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
		},
	});
}

export function useResendRegistrationOtpMutation() {
	return useMutation<
		ResendRegistrationOtpResponse,
		Error,
		ResendRegistrationOtpRequest
	>({
		mutationKey: ["auth", "resend-otp"],
		mutationFn: resendRegistrationOtp,
	});
}

