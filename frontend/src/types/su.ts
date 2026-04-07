export type ClubFilter =
  | "all"
  | "approved"
  | "pending"
  | "rejected";

export type ClubApprovalStatus = "approved" | "pending" | "rejected";
export type ClubLifecycleStatus = "active";

export interface SocialLink {
  id: string;
  label: string;
  value: string;
}

export interface ClubApprovalItem {
  id: string;
  name: string;
  acronym: string;
  description: string;
  categories: string[];
  socialLinks: SocialLink[];
  approvalStatus: ClubApprovalStatus;
  lifecycleStatus: ClubLifecycleStatus;
  logoUrl?: string;
}

export interface ClubApprovalSummary {
  approvedClubs: number;
  pendingRequests: number;
}

export type AnnouncementStatus = "draft" | "scheduled" | "published" | "expired";

export interface AnnouncementItem {
  id: string;
  title: string;
  description: string;
  announceAt: string;
  links: string[];
  status: AnnouncementStatus;
}

export interface AnnouncementDraftInput {
  id?: string;
  title: string;
  description: string;
  announceAt: string;
  links: string[];
}

export interface AnnouncementBuckets {
  drafts: AnnouncementItem[];
  upcoming: AnnouncementItem[];
  published: AnnouncementItem[];
}