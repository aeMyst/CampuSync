import { useMutation, useQueryClient } from "@tanstack/react-query";
  createClub,
import type {
  CreateClubRequest,
} from "@/types/club";
export function useCreateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateClubRequest) => createClub(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs"] }),
  });
}
