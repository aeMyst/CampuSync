import {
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