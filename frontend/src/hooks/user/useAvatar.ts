import { useMutation } from "@tanstack/react-query";

import { deleteAvatar, uploadAvatar } from "@/api/user/userApi";
import { useAuth } from "@/context/AuthContext";

export function useUploadAvatar() {
  const { refreshUser } = useAuth();

  return useMutation({
    mutationKey: ["user", "uploadAvatar"],
    mutationFn: (file: File) => uploadAvatar(file),
    onSuccess: async () => {
      await refreshUser();
    },
  });
}

export function useDeleteAvatar() {
  const { refreshUser } = useAuth();

  return useMutation({
    mutationKey: ["user", "deleteAvatar"],
    mutationFn: () => deleteAvatar(),
    onSuccess: async () => {
      await refreshUser();
    },
  });
}
