import ActivityFeedItem from "@/components/admin/ActivityFeedItem";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useActivityLog } from "@/hooks/activity/useActivityLog";
import type { ActivityType } from "@/types/activity";
import { formatDistanceToNow } from "date-fns";
import { BadgeMinus, Bell, Check, ChevronDown, ChevronLeft, Filter, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Human-readable labels for each backend enum value.
const ACTIVITY_TITLES: Record<ActivityType, string> = {
  UNIVERSITY_REQUESTED: "New Request Submitted",
  UNIVERSITY_APPROVED: "University Approved",
  UNIVERSITY_DENIED: "University Declined",
  CLUB_REQUESTED: "Club Request Submitted",
  CLUB_APPROVED: "Club Approved",
  CLUB_DENIED: "Club Declined",
  STUDENT_UNION_CREATED: "Student Union Created",
};

// "All" maps to undefined so the API request omits the type filter param entirely.
const FILTER_OPTIONS: { label: string; value: ActivityType | undefined }[] = [
  { label: "All", value: undefined },
  { label: "University Requested", value: "UNIVERSITY_REQUESTED" },
  { label: "University Approved", value: "UNIVERSITY_APPROVED" },
  { label: "University Declined", value: "UNIVERSITY_DENIED" },
  { label: "Club Requested", value: "CLUB_REQUESTED" },
  { label: "Club Approved", value: "CLUB_APPROVED" },
  { label: "Club Declined", value: "CLUB_DENIED" },
  { label: "Student Union Created", value: "STUDENT_UNION_CREATED" },
];

const triggerClass =
  "h-10 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-5 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";
const dropdownContentClass =
  "min-w-[12rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";
const dropdownItemClass =
  "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";

function activityIcon(type: ActivityType) {
  switch (type) {
    case "UNIVERSITY_APPROVED":
    case "CLUB_APPROVED":
      return <Check />;
    case "UNIVERSITY_DENIED":
    case "CLUB_DENIED":
      return <X />;
    case "STUDENT_UNION_CREATED":
      return <BadgeMinus />;
    default:
      return <Bell />;
  }
}

const PAGE_SIZE = 20;

export default function ActivityHistoryPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [typeFilter, setTypeFilter] = useState<ActivityType | undefined>(undefined);

  const { data, isLoading } = useActivityLog(page, PAGE_SIZE, typeFilter);

  const totalPages = data?.totalPages ?? 0;
  // Find the label for the currently active filter to display in the dropdown trigger.
  const activeFilterLabel =
    FILTER_OPTIONS.find((o) => o.value === typeFilter)?.label ?? "All";

  function handleFilterChange(value: ActivityType | undefined) {
    setTypeFilter(value);
    // Reset to page 0 whenever the filter changes — the current page may not exist
    // in the filtered result set.
    setPage(0);
  }

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="flex-1 text-2xl font-bold text-gray-900">Activity History</h1>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className={triggerClass}>
                <Filter className="h-4 w-4" />
                {activeFilterLabel}
                <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={dropdownContentClass}>
              {FILTER_OPTIONS.map((opt) => (
                <DropdownMenuItem
                  key={opt.label}
                  className={dropdownItemClass}
                  onSelect={() => handleFilterChange(opt.value)}
                >
                  {opt.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-col gap-3">
          {isLoading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-gray-100"
              />
            ))}

          {!isLoading &&
            data?.content.map((item) => (
              <ActivityFeedItem
                key={item.id}
                icon={activityIcon(item.activityType)}
                activityType={item.activityType}
                title={ACTIVITY_TITLES[item.activityType]}
                subtitle={item.targetName}
                // Only show the university as a secondary line when the target is a club or SU —
                // for university events the target and university name are identical.
                detail={item.universityName !== item.targetName ? (item.universityName ?? undefined) : undefined}
                timestamp={formatDistanceToNow(new Date(item.occurredAt), {
                  addSuffix: true,
                })}
              />
            ))}

          {!isLoading && data?.content.length === 0 && (
            <p className="text-center text-sm text-gray-500">No activity found.</p>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-full"
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600">
              Page {page + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-full"
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
