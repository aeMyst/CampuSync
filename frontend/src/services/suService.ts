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

const initialClubApprovals: ClubApprovalItem[] = [
  {
    id: "club-1",
    name: "Oshawoot Lovers",
    acronym: "OWL",
    description: "Fans of Oshawott and community-driven Pokemon meetups.",
    categories: ["Anime", "Gaming"],
    socialLinks: [
      { id: "discord", label: "Discord", value: "discord.gg/oshawoot" },
      { id: "email", label: "Email", value: "oshawoot@campusync.ca" },
      {
        id: "linkedin",
        label: "LinkedIn",
        value: "linkedin.com/company/oshawoot",
      },
    ],
    approvalStatus: "approved",
    lifecycleStatus: "active",
  },
  {
    id: "club-2",
    name: "Eevee Enthusiasts",
    acronym: "EVE",
    description:
      "A fun community for students who love Eevee and its evolutions.",
    categories: ["Gaming", "Social"],
    socialLinks: [
      { id: "discord", label: "Discord", value: "discord.gg/eevee" },
      { id: "email", label: "Email", value: "eevee@campusync.ca" },
      {
        id: "linkedin",
        label: "LinkedIn",
        value: "linkedin.com/company/eevee",
      },
    ],
    approvalStatus: "pending",
    lifecycleStatus: "active",
  },
  {
    id: "club-3",
    name: "Piplup Pals",
    acronym: "PIP",
    description: "Water-type themed events and study sessions.",
    categories: ["Study", "Social"],
    socialLinks: [
      { id: "discord", label: "Discord", value: "discord.gg/piplup" },
      { id: "email", label: "Email", value: "piplup@campusync.ca" },
      {
        id: "linkedin",
        label: "LinkedIn",
        value: "linkedin.com/company/piplup",
      },
    ],
    approvalStatus: "rejected",
    lifecycleStatus: "active",
  },
  {
    id: "club-4",
    name: "Tandemaus Together",
    acronym: "TDT",
    description: "A tight-knit club for volunteer and campus care initiatives.",
    categories: ["Volunteer", "Community"],
    socialLinks: [
      { id: "discord", label: "Discord", value: "discord.gg/tandemaus" },
      { id: "email", label: "Email", value: "tandemaus@campusync.ca" },
      {
        id: "linkedin",
        label: "LinkedIn",
        value: "linkedin.com/company/tandemaus",
      },
    ],
    approvalStatus: "approved",
    lifecycleStatus: "deactivated",
  },
];

let clubApprovalsStore = [...initialClubApprovals];

export const getClubApprovals = () => [...clubApprovalsStore];

export const getClubSummary = (): ClubApprovalSummary => ({
  totalClubs: clubApprovalsStore.length,
  pendingRequests: clubApprovalsStore.filter(
    (club) => club.approvalStatus === "pending",
  ).length,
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
    case "deactivated":
      return clubs.filter((club) => club.lifecycleStatus === "deactivated");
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

const initialAnnouncements: AnnouncementItem[] = [
  {
    id: "announcement-1",
    title: "Student Union Announcement",
    description:
      "The Student Union would like to remind all students to stay informed about upcoming campus initiatives, events, and opportunities throughout the semester.",
    announceAt: "2026-03-20T10:00",
    links: ["https://campusync.su/announcement/details"],
    status: "scheduled",
  },
  {
    id: "announcement-2",
    title: "Exam Relief Week",
    description:
      "Join wellness booths and free snack stations during exam week.",
    announceAt: "2026-02-05T08:30",
    links: ["https://campusync.su/events/exam-relief"],
    status: "published",
  },
  {
    id: "announcement-3",
    title: "Clubs Funding Deadline",
    description: "Funding applications close this Friday at 5 PM.",
    announceAt: "2026-01-15T17:00",
    links: ["https://campusync.su/funding"],
    status: "expired",
  },
];

let announcementsStore = [...initialAnnouncements];

const byAnnounceAtDesc = (a: AnnouncementItem, b: AnnouncementItem) =>
  new Date(b.announceAt).getTime() - new Date(a.announceAt).getTime();

const bucketAnnouncements = (
  items: AnnouncementItem[],
): AnnouncementBuckets => {
  const current = items
    .filter((announcement) => announcement.status === "scheduled")
    .sort(byAnnounceAtDesc);

  const past = items
    .filter(
      (announcement) =>
        announcement.status === "published" ||
        announcement.status === "expired",
    )
    .sort(byAnnounceAtDesc);

  return { current, past };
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
  if (input.id) {
    announcementsStore = announcementsStore.map((announcement) =>
      announcement.id === input.id
        ? { ...announcement, ...input, status: "scheduled" as const }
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
      status: "scheduled",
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

export const fetchClubApprovals = async (): Promise<ClubApprovalItem[]> => {
  try {
    const response = await api.get<ClubApprovalItem[]>(
      SU_ENDPOINTS.clubApprovals,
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
        lifecycleStatus: club.lifecycleStatus?.toLowerCase() ?? "active",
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
        announceAt: post.publishedAt ?? post.createdAt,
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
    if (input.id) {
      await api.put(SU_ENDPOINTS.suPost(suId, input.id), {
        ...input,
        status: "DRAFT",
      });
    } else {
      await api.post(SU_ENDPOINTS.suPosts(suId), {
        ...input,
        status: "DRAFT",
      });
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
  try {
    if (input.id) {
      await api.put(SU_ENDPOINTS.suPost(suId, input.id), {
        ...input,
        status: "SCHEDULED",
      });
    } else {
      await api.post(SU_ENDPOINTS.suPosts(suId), {
        ...input,
        status: "SCHEDULED",
      });
    }
  } catch {
    // backend not ready yet, continue with local mock update
  }

  postAnnouncement(input);
};

export const getSu = async (suId: string) => {
  const response = await api.get(`/su/${suId}`);
  return response.data;
};
