import {
  type AnnouncementBuckets,
  type AnnouncementDraftInput,
  type AnnouncementItem,
  type ClubApprovalItem,
  type ClubApprovalSummary,
  type ClubFilter,
} from "@/types/su";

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
      { id: "linkedin", label: "LinkedIn", value: "linkedin.com/company/oshawoot" },
    ],
    approvalStatus: "approved",
    lifecycleStatus: "active",
  },
  {
    id: "club-2",
    name: "Eevee Enthusiasts",
    acronym: "EVE",
    description: "A fun community for students who love Eevee and its evolutions.",
    categories: ["Gaming", "Social"],
    socialLinks: [
      { id: "discord", label: "Discord", value: "discord.gg/eevee" },
      { id: "email", label: "Email", value: "eevee@campusync.ca" },
      { id: "linkedin", label: "LinkedIn", value: "linkedin.com/company/eevee" },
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
      { id: "linkedin", label: "LinkedIn", value: "linkedin.com/company/piplup" },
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
      { id: "linkedin", label: "LinkedIn", value: "linkedin.com/company/tandemaus" },
    ],
    approvalStatus: "approved",
    lifecycleStatus: "deactivated",
  },
];

let clubApprovalsStore = [...initialClubApprovals];

export const getClubApprovals = () => [...clubApprovalsStore];

export const getClubSummary = (): ClubApprovalSummary => ({
  totalClubs: clubApprovalsStore.length,
  pendingRequests: clubApprovalsStore.filter((club) => club.approvalStatus === "pending").length,
});

export const filterClubApprovals = (
  clubs: ClubApprovalItem[],
  filter: ClubFilter
): ClubApprovalItem[] => {
  switch (filter) {
    case "approved":
      return clubs.filter(
        (club) => club.approvalStatus === "approved" && club.lifecycleStatus === "active"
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
  nextStatus: "approved" | "pending" | "rejected"
) => {
  clubApprovalsStore = clubApprovalsStore.map((club) =>
    club.id === clubId ? { ...club, approvalStatus: nextStatus } : club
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
    description: "Join wellness booths and free snack stations during exam week.",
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

export const getAnnouncementBuckets = (): AnnouncementBuckets => {
  const current = announcementsStore
    .filter((announcement) => announcement.status === "scheduled")
    .sort(byAnnounceAtDesc);

  const past = announcementsStore
    .filter((announcement) =>
      announcement.status === "published" || announcement.status === "expired"
    )
    .sort(byAnnounceAtDesc);

  return { current, past };
};

export const saveAnnouncementDraft = (input: AnnouncementDraftInput) => {
  if (input.id) {
    announcementsStore = announcementsStore.map((announcement) =>
      announcement.id === input.id
        ? { ...announcement, ...input, status: "draft" as const }
        : announcement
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
        : announcement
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