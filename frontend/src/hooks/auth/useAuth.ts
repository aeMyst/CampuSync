import { useMutation } from "@tanstack/react-query";
import { login, register } from "../../api/auth/authApi";
import { AUTH_TOKEN_STORAGE_KEY } from "../../api/client";
import type {
  LoginUserRequest,
  LoginUserResponse,
  RegisterUserRequest,
  RegisterUserResponse,
} from "../../types/auth";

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
    onSuccess: (data) => {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, data.token);
    },
  });
}
