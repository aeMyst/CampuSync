import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Clock3, Users } from "lucide-react";
import {
  type ClubApprovalItem,
  type ClubApprovalSummary,
  type ClubFilter,
} from "@/types/su";

const filters: ClubFilter[] = ["all", "approved", "pending", "rejected", "deactivated"];

const filterStyles: Record<ClubFilter, { active: string; inactive: string }> = {
  all: {
    active: "bg-university-accent text-white border-university-accent hover:bg-university-accent/90 hover:text-white",
    inactive:
      "bg-white text-university-accent border-university-accent hover:bg-university-accent/10 hover:text-university-accent",
  },
  approved: {
    active: "bg-green-100 text-green-700 border-green-300 hover:bg-green-100 hover:text-green-700",
    inactive: "bg-white text-green-700 border-green-300 hover:bg-green-50 hover:text-green-700",
  },
  pending: {
    active: "bg-pending-subtle text-pending-fg border-pending-border hover:bg-pending-subtle hover:text-pending-fg",
    inactive: "bg-white text-pending-fg border-pending-border hover:bg-pending-subtle/50 hover:text-pending-fg",
  },
  rejected: {
    active: "bg-red-100 text-red-700 border-red-300 hover:bg-red-100 hover:text-red-700",
    inactive: "bg-white text-red-700 border-red-300 hover:bg-red-50 hover:text-red-700",
  },
  deactivated: {
    active: "bg-sky-100 text-sky-700 border-sky-300 hover:bg-sky-100 hover:text-sky-700",
    inactive: "bg-white text-sky-700 border-sky-300 hover:bg-sky-50 hover:text-sky-700",
  },
};

const getStatusLabel = (club: ClubApprovalItem) => {
  if (club.lifecycleStatus === "deactivated") return "Deactivated";
  if (club.approvalStatus === "approved") return "Approved";
  if (club.approvalStatus === "rejected") return "Rejected";
  return "Pending";
};

const getStatusClass = (club: ClubApprovalItem) => {
  if (club.lifecycleStatus === "deactivated") return "bg-sky-100 text-sky-700";
  if (club.approvalStatus === "approved") return "bg-green-100 text-green-700";
  if (club.approvalStatus === "rejected") return "bg-red-100 text-red-700";
  return "bg-pending-subtle text-pending-fg";
};

interface ClubApprovalCardsProps {
  clubs: ClubApprovalItem[];
  summary: ClubApprovalSummary;
  activeFilter: ClubFilter;
  onFilterChange: (filter: ClubFilter) => void;
  onOpenClub: (club: ClubApprovalItem) => void;
}

export default function ClubApprovalCards({
  clubs,
  summary,
  activeFilter,
  onFilterChange,
  onOpenClub,
}: ClubApprovalCardsProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Card
          className={`border-university-accent/20 bg-university-accent/5 cursor-pointer transition-colors ${
            activeFilter === "all" ? "ring-2 ring-university-accent/40" : "hover:bg-university-accent/10"
          }`}
          role="button"
          tabIndex={0}
          onClick={() => onFilterChange("all")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onFilterChange("all");
            }
          }}
        >
          <CardContent className="flex items-center justify-center gap-4 py-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-university-accent/15 text-university-accent">
              <Users className="h-7 w-7" />
            </div>
            <div className="space-y-1 text-left">
              <p className="text-base font-semibold leading-tight text-university-accent">Total Clubs</p>
              <p className="text-4xl font-bold leading-none text-university-accent">{summary.totalClubs}</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`border-pending-border bg-pending-subtle/50 cursor-pointer transition-colors ${
            activeFilter === "pending" ? "ring-2 ring-pending-border" : "hover:bg-pending-subtle"
          }`}
          role="button"
          tabIndex={0}
          onClick={() => onFilterChange("pending")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onFilterChange("pending");
            }
          }}
        >
          <CardContent className="flex items-center justify-center gap-4 py-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pending-subtle text-pending-fg">
              <Clock3 className="h-7 w-7" />
            </div>
            <div className="space-y-1 text-left">
              <p className="text-base font-semibold leading-tight text-pending-fg">Pending Requests</p>
              <p className="text-4xl font-bold leading-none text-pending-fg">{summary.pendingRequests}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-university-accent/15">
        <CardHeader className="space-y-4">
          <CardTitle className="text-lg text-university-accent">Club Requests</CardTitle>
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <Button
                key={filter}
                type="button"
                size="sm"
                variant="outline"
                className={`capitalize ${
                  activeFilter === filter
                    ? filterStyles[filter].active
                    : filterStyles[filter].inactive
                }`}
                onClick={() => onFilterChange(filter)}
              >
                {activeFilter === filter && <Check className="mr-1 h-3.5 w-3.5" />}
                {filter}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {clubs.length === 0 ? (
              <div className="rounded-md border border-dashed border-university-accent/30 p-6 text-center text-sm text-gray-500">
                No clubs found for this filter.
              </div>
            ) : (
              clubs.map((club) => (
                <div
                  key={club.id}
                  className="rounded-lg border border-university-accent/25 p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between cursor-pointer hover:bg-university-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/40"
                  onClick={() => onOpenClub(club)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenClub(club);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 rounded-full border border-university-accent/25 bg-university-accent/5" />
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{club.name}</p>
                      <p className="text-sm text-gray-500">{club.acronym}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-9 items-center rounded px-3 text-sm font-semibold ${getStatusClass(
                        club
                      )}`}
                    >
                      {getStatusLabel(club)}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenClub(club);
                      }}
                    >
                      Review
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}