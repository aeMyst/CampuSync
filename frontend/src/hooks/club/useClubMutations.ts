import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveClub, createClub, denyClub, transferPresident } from "@/api/club/clubApi";
import type { CreateClubRequest, DenyClubRequest, TransferPresidentRequest } from "@/types/club";

export function useCreateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateClubRequest) => createClub(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs"] }),
  });
}

export function useApproveClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => approveClub(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs"] }),
  });
}

export function useDenyClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DenyClubRequest }) => denyClub(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs"] }),
  });
}

export function useTransferPresident(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TransferPresidentRequest) => transferPresident(clubId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}