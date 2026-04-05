import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addClubMember,
  approveClub,
  createClub,
  denyClub,
  removeClubMember,
  transferPresident,
  updateClubLinks,
  updateClubMemberRole,
} from "@/api/club/clubApi";
import type {
  AddClubMemberRequest,
  CreateClubRequest,
  DenyClubRequest,
  TransferPresidentRequest,
  UpdateClubLinksRequest,
  UpdateClubMemberRoleRequest,
} from "@/types/club";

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

export function useAddClubMember(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AddClubMemberRequest) => addClubMember(clubId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}

export function useRemoveClubMember(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeClubMember(clubId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] }),
  });
}

export function useUpdateClubLinks(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateClubLinksRequest) => updateClubLinks(clubId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}

export function useUpdateClubMemberRole(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, body }: { userId: string; body: UpdateClubMemberRoleRequest }) =>
      updateClubMemberRole(clubId, userId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] }),
  });
}