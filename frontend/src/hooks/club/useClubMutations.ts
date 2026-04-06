import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addClubMember, addClubTags, approveClub, createClub, denyClub, followClub, removeClubMember, transferPresident, unfollowClub, updateClubLinks, updateClubMemberRole, uploadClubLogo, uploadClubBanner } from "@/api/club/clubApi";
import type { AddClubMemberRequest, Club, ClubFollowersResponse, CreateClubRequest, DenyClubRequest, TransferPresidentRequest, UpdateClubLinksRequest, UpdateClubMemberRoleRequest } from "@/types/club";
import type { UserMembershipsResponse } from "@/types/user";

/** Cache key for GET /users/me/memberships (see useUserMemberships). */
const USER_MEMBERSHIPS_QUERY_KEY = ["memberships", "me"] as const;

type FollowMembershipMutationContext = {
  previousMemberships: UserMembershipsResponse | undefined;
};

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
  return useMutation<ClubFollowersResponse, Error, void, FollowMembershipMutationContext>({
    mutationFn: () => followClub(clubId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: USER_MEMBERSHIPS_QUERY_KEY });

      const previousMemberships = queryClient.getQueryData<UserMembershipsResponse>(USER_MEMBERSHIPS_QUERY_KEY);

      queryClient.setQueryData<UserMembershipsResponse>(USER_MEMBERSHIPS_QUERY_KEY, (old) => {
        if (!old) return old;
        if (old.clubMemberships.some((m) => m.clubId === clubId)) return old;
        const clubName = queryClient.getQueryData<Club>(["clubs", clubId])?.name ?? "";
        return {
          ...old,
          clubMemberships: [...old.clubMemberships, { clubId, clubName, role: "CLUB_MEMBER" }],
        };
      });

      return { previousMemberships };
    },
    onError: (_err, _variables, context) => {
      if (context) {
        queryClient.setQueryData(USER_MEMBERSHIPS_QUERY_KEY, context.previousMemberships);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: USER_MEMBERSHIPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] });
    },
  });
}

export function useUnfollowClub(clubId: string) {
  const queryClient = useQueryClient();
  return useMutation<ClubFollowersResponse, Error, void, FollowMembershipMutationContext>({
    mutationFn: () => unfollowClub(clubId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: USER_MEMBERSHIPS_QUERY_KEY });

      const previousMemberships = queryClient.getQueryData<UserMembershipsResponse>(USER_MEMBERSHIPS_QUERY_KEY);

      queryClient.setQueryData<UserMembershipsResponse>(USER_MEMBERSHIPS_QUERY_KEY, (old) => {
        if (!old) return old;
        return {
          ...old,
          clubMemberships: old.clubMemberships.filter((m) => m.clubId !== clubId),
        };
      });

      return { previousMemberships };
    },
    onError: (_err, _variables, context) => {
      if (context) {
        queryClient.setQueryData(USER_MEMBERSHIPS_QUERY_KEY, context.previousMemberships);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: USER_MEMBERSHIPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] });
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
    mutationFn: ({ userId, body }: { userId: string; body: UpdateClubMemberRoleRequest }) => updateClubMemberRole(clubId, userId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clubs", clubId, "members"] }),
  });
}

export function useUploadClubLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, file }: { clubId: string; file: File }) => uploadClubLogo(clubId, file),
    // Invalidating the club query causes the page to re-fetch the club DTO, which now
    // contains a new logoUrl with a fresh ?v=timestamp — forcing the browser to load
    // the new image instead of the cached one.
    onSuccess: (_data, { clubId }) => queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}

export function useUploadClubBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, file }: { clubId: string; file: File }) => uploadClubBanner(clubId, file),
    // Same cache-busting approach as useUploadClubLogo.
    onSuccess: (_data, { clubId }) => queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}

export function useAddClubTags() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ clubId, slugs }: { clubId: string; slugs: string[] }) => addClubTags(clubId, slugs),
    onSuccess: (_data, { clubId }) => queryClient.invalidateQueries({ queryKey: ["clubs", clubId] }),
  });
}
