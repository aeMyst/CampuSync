import { useMutation } from "@tanstack/react-query";

import { changePassword } from "@/api/user/userApi";
import type { ChangePasswordRequest } from "@/types/user";

export function useChangePassword() {
  return useMutation({
    mutationKey: ["user", "changePassword"],
    mutationFn: (body: ChangePasswordRequest) => changePassword(body),
  });
}
