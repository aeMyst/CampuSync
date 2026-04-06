// Mirror of the ActivityType Java enum in the backend.
// Extend both here and in the enum when adding new tracked actions.
export type ActivityType =
  | "UNIVERSITY_REQUESTED"
  | "UNIVERSITY_APPROVED"
  | "UNIVERSITY_DENIED"
  | "CLUB_REQUESTED"
  | "CLUB_APPROVED"
  | "CLUB_DENIED"
  | "STUDENT_UNION_CREATED";

export interface ActivityLog {
  id: string;
  activityType: ActivityType;
  actorName: string;
  // The specific entity that was acted on (university name, club name, SU name).
  targetName: string;
  // Nullable — not every action is scoped to a university (e.g. future global events).
  universityName: string | null;
  universityId: string | null;
  // ISO-8601 string from the backend; parse with new Date() before displaying.
  occurredAt: string;
}

// Matches Spring's Page<T> response shape so content + pagination can be consumed directly.
export interface ActivityLogPage {
  content: ActivityLog[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
