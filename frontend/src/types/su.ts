export type ClubFilter =
  | "all"
  | "approved"
  | "pending"
  | "rejected"
  | "deactivated";

export type ClubApprovalStatus = "approved" | "pending" | "rejected";
export type ClubLifecycleStatus = "active" | "deactivated";