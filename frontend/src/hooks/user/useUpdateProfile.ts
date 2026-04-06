import { useMutation } from "@tanstack/react-query";

import { updateProfile } from "@/api/user/userApi";
import { useAuth } from "@/context/AuthContext";
import type { UpdateProfileRequest } from "@/types/user";

export function useUpdateProfile() {
  const { refreshUser } = useAuth();

  return useMutation({
    mutationKey: ["user", "updateProfile"],
    mutationFn: (body: UpdateProfileRequest) => updateProfile(body),
    onSuccess: async () => {
      await refreshUser();
    },
  });
}
