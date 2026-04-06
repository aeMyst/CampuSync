import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addClubMember,
  addClubTags,
  approveClub,
  createClub,
  denyClub,
  followClub,
  removeClubMember,
  transferPresident,
  unfollowClub,
  updateClubLinks,
  updateClubMemberRole,
  uploadClubLogo,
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

export function useFollowClub(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => followClub(clubId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["users", "me", "memberships"] });
    },
  });
}

export function useUnfollowClub(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unfollowClub(clubId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["users", "me", "memberships"] });
    },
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

export function useUploadClubLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, file }: { clubId: string; file: File }) =>
      uploadClubLogo(clubId, file),
    onSuccess: (_data, { clubId }) =>
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}

export function useAddClubTags() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, slugs }: { clubId: string; slugs: string[] }) =>
      addClubTags(clubId, slugs),
    onSuccess: (_data, { clubId }) =>
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}