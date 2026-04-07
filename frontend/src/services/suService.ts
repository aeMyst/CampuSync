import {
  type AnnouncementBuckets,
  type AnnouncementDraftInput,
  type AnnouncementItem,
  type ClubApprovalItem,
  type ClubApprovalSummary,
  type ClubFilter,
} from "@/types/su";
import api from "@/services/api";

const SU_ENDPOINTS = {
  clubApprovals: "/clubs", // GET /api/clubs
  clubApprove: (id: string) => `/clubs/${id}/approve`,
  clubDeny: (id: string) => `/clubs/${id}/deny`,
  suPosts: (suId: string) => `/su/${suId}/posts`,
  suPost: (suId: string, postId: string) => `/su/${suId}/posts/${postId}`,
};

let clubApprovalsStore: ClubApprovalItem[] = [];

export const getClubApprovals = () => [...clubApprovalsStore];

export const getClubSummary = (): ClubApprovalSummary => ({
  approvedClubs: clubApprovalsStore.filter((club) => club.approvalStatus === "approved").length,
  pendingRequests: clubApprovalsStore.filter((club) => club.approvalStatus === "pending").length,
});

export const filterClubApprovals = (
  clubs: ClubApprovalItem[],
  filter: ClubFilter,
): ClubApprovalItem[] => {
  switch (filter) {
    case "approved":
      return clubs.filter(
        (club) =>
          club.approvalStatus === "approved" &&
          club.lifecycleStatus === "active",
      );
    case "pending":
      return clubs.filter((club) => club.approvalStatus === "pending");
    case "rejected":
      return clubs.filter((club) => club.approvalStatus === "rejected");
    default:
      return clubs;
  }
};

export const updateClubApprovalStatus = (
  clubId: string,
  nextStatus: "approved" | "pending" | "rejected",
) => {
  clubApprovalsStore = clubApprovalsStore.map((club) =>
    club.id === clubId ? { ...club, approvalStatus: nextStatus } : club,
  );
};

let announcementsStore: AnnouncementItem[] = [];

const byAnnounceAtDesc = (a: AnnouncementItem, b: AnnouncementItem) =>
  new Date(b.announceAt).getTime() - new Date(a.announceAt).getTime();

const bucketAnnouncements = (
  items: AnnouncementItem[],
): AnnouncementBuckets => {
  const now = new Date();

  const drafts = items
    .filter((a) => a.status === "draft")
    .sort(byAnnounceAtDesc);

  const upcoming = items
    .filter((a) => a.status === "scheduled" && new Date(a.announceAt) > now)
    .sort(byAnnounceAtDesc);

  const published = items
    .filter(
      (a) =>
        a.status === "published" ||
        a.status === "expired" ||
        (a.status === "scheduled" && new Date(a.announceAt) <= now),
    )
    .sort(byAnnounceAtDesc);

  return { drafts, upcoming, published };
};

// const mapNextStatusToBackendStatus = (
//   status: "approved" | "pending" | "rejected",
// ) => {
//   if (status === "approved") return "APPROVED";
//   if (status === "rejected") return "REJECTED";
//   return "PENDING";
// };

export const getAnnouncementBuckets = (): AnnouncementBuckets => {
  return bucketAnnouncements(announcementsStore);
};

export const saveAnnouncementDraft = (input: AnnouncementDraftInput) => {
  if (input.id) {
    announcementsStore = announcementsStore.map((announcement) =>
      announcement.id === input.id
        ? { ...announcement, ...input, status: "draft" as const }
        : announcement,
    );
    return;
  }

  announcementsStore = [
    {
      id: `announcement-${crypto.randomUUID()}`,
      title: input.title,
      description: input.description,
      announceAt: input.announceAt,
      links: input.links,
      status: "draft",
    },
    ...announcementsStore,
  ];
};

export const postAnnouncement = (input: AnnouncementDraftInput) => {
  const isFuture = input.announceAt ? new Date(input.announceAt) > new Date() : false;
  const localStatus = isFuture ? "scheduled" as const : "published" as const;
  if (input.id) {
    announcementsStore = announcementsStore.map((announcement) =>
      announcement.id === input.id
        ? { ...announcement, ...input, status: localStatus }
        : announcement,
    );
    return;
  }

  announcementsStore = [
    {
      id: `announcement-${crypto.randomUUID()}`,
      title: input.title,
      description: input.description,
      announceAt: input.announceAt,
      links: input.links,
      status: localStatus,
    },
    ...announcementsStore,
  ];
};

const mapApprovalStatus = (
  status: string,
): "approved" | "pending" | "rejected" => {
  switch (status?.toUpperCase()) {
    case "APPROVED":
      return "approved";
    case "DENIED":
    case "REJECTED":
      return "rejected";
    default:
      return "pending";
  }
};

export const fetchClubApprovals = async (
  studentUnionId?: string,
): Promise<ClubApprovalItem[]> => {
  try {
    const response = await api.get<ClubApprovalItem[]>(
      SU_ENDPOINTS.clubApprovals,
      { params: studentUnionId ? { studentUnionId } : undefined },
    );
    if (Array.isArray(response.data)) {
      clubApprovalsStore = response.data.map((club: any) => ({
        id: club.id,
        name: club.name,
        acronym: club.acronym ?? "",
        description: club.description ?? "",
        categories: club.categories ?? [],
        socialLinks:
          club.socialLinks ??
          [
            club.discordUrl && {
              id: "discord",
              label: "Discord",
              value: club.discordUrl,
            },
            club.instagramUrl && {
              id: "instagram",
              label: "Instagram",
              value: club.instagramUrl,
            },
            club.linkedinUrl && {
              id: "linkedin",
              label: "LinkedIn",
              value: club.linkedinUrl,
            },
            club.externalUrl && {
              id: "external",
              label: "Website",
              value: club.externalUrl,
            },
          ].filter(Boolean),
        approvalStatus: mapApprovalStatus(club.status),
        lifecycleStatus: "active",
        logoUrl: club.logoUrl ?? undefined,
      }));
    }
  } catch {
    // backend not ready yet, continue with local mock store
  }

  return getClubApprovals();
};

export const fetchClubSummary = async (): Promise<ClubApprovalSummary> => {
  // try {
  //   const response = await api.get<ClubApprovalSummary>(
  //     SU_ENDPOINTS.clubSummary,
  //   );
  //   if (
  //     response.data?.totalClubs !== undefined &&
  //     response.data?.pendingRequests !== undefined
  //   ) {
  //     return response.data;
  //   }
  // } catch {
  //   // backend not ready yet, continue with local computed summary
  // }

  return getClubSummary();
};

export const setClubApprovalStatus = async (
  clubId: string,
  nextStatus: "approved" | "pending" | "rejected",
  reason?: string,
) => {
  try {
    if (nextStatus === "approved") {
      await api.patch(`/clubs/${clubId}/approve`);
    } else if (nextStatus === "rejected") {
      await api.patch(`/clubs/${clubId}/deny`, {
        reason: reason ?? "Denied by SU",
      });
    }
  } catch {
    // backend not ready yet, continue with local mock update
  }

  updateClubApprovalStatus(clubId, nextStatus);
};

export const fetchAnnouncementBuckets = async (
  suId: string,
): Promise<AnnouncementBuckets> => {
  try {
    const response = await api.get<AnnouncementItem[]>(
      SU_ENDPOINTS.suPosts(suId),
    );
    if (Array.isArray(response.data)) {
      announcementsStore = response.data.map((post: any) => ({
        id: post.id,
        title: post.title,
        description: post.content ?? "",
        announceAt: post.announceAt ?? post.publishedAt ?? post.createdAt,
        links: post.links ?? [],
        status: post.status?.toLowerCase() ?? "draft",
      }));
    }
  } catch {
    // backend not ready yet, continue with local mock store
  }

  return getAnnouncementBuckets();
};

export const saveAnnouncementDraftAsync = async (
  suId: string,
  input: AnnouncementDraftInput,
) => {
  try {
    const body = {
      title: input.title,
      content: input.description,
      announceAt: input.announceAt ? input.announceAt.replace("T", "T").padEnd(19, ":00") : null,
      links: input.links,
      status: "DRAFT",
    };
    if (input.id) {
      await api.put(SU_ENDPOINTS.suPost(suId, input.id), body);
    } else {
      await api.post(SU_ENDPOINTS.suPosts(suId), body);
    }
  } catch {
    // backend not ready yet, continue with local mock update
  }

  saveAnnouncementDraft(input);
};

export const postAnnouncementAsync = async (
  suId: string,
  input: AnnouncementDraftInput,
) => {
  const isFuture = input.announceAt ? new Date(input.announceAt) > new Date() : false;
  const backendStatus = isFuture ? "SCHEDULED" : "PUBLISHED";
  try {
    const body = {
      title: input.title,
      content: input.description,
      announceAt: input.announceAt ? input.announceAt.padEnd(19, ":00") : null,
      links: input.links,
      status: backendStatus,
    };
    if (input.id) {
      await api.put(SU_ENDPOINTS.suPost(suId, input.id), body);
    } else {
      await api.post(SU_ENDPOINTS.suPosts(suId), body);
    }
  } catch {
    // backend not ready yet, continue with local mock update
  }

  postAnnouncement(input);
};

export const deleteAnnouncementAsync = async (
  suId: string,
  announcementId: string,
) => {
  try {
    await api.delete(SU_ENDPOINTS.suPost(suId, announcementId));
  } catch {
    // backend not ready yet, continue with local mock update
  }

  announcementsStore = announcementsStore.filter((a) => a.id !== announcementId);
};

export const getSu = async (suId: string) => {
  const response = await api.get(`/su/${suId}`);
  return response.data;
};
