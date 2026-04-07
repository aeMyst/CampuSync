import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Clock3, Users } from "lucide-react";
import {
  type ClubApprovalItem,
  type ClubApprovalSummary,
  type ClubFilter,
} from "@/types/su";

const filters: ClubFilter[] = ["all", "approved", "pending", "rejected"];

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
};

const filterCountStyles: Record<ClubFilter, { active: string; inactive: string }> = {
  all: {
    active: "bg-white/20 text-white",
    inactive: "bg-university-accent/10 text-university-accent",
  },
  approved: {
    active: "bg-green-200 text-green-700",
    inactive: "bg-green-100 text-green-700",
  },
  pending: {
    active: "bg-pending-border/50 text-pending-fg",
    inactive: "bg-pending-subtle text-pending-fg",
  },
  rejected: {
    active: "bg-red-200 text-red-700",
    inactive: "bg-red-100 text-red-700",
  },
};

const getStatusLabel = (club: ClubApprovalItem) => {
  if (club.approvalStatus === "approved") return "Approved";
  if (club.approvalStatus === "rejected") return "Rejected";
  return "Pending";
};

const getStatusClass = (club: ClubApprovalItem) => {
  if (club.approvalStatus === "approved") return "bg-green-100 text-green-700";
  if (club.approvalStatus === "rejected") return "bg-red-100 text-red-700";
  return "bg-pending-subtle text-pending-fg";
};

interface ClubApprovalCardsProps {
  clubs: ClubApprovalItem[];
  summary: ClubApprovalSummary;
  filterCounts: Record<ClubFilter, number>;
  activeFilter: ClubFilter;
  onFilterChange: (filter: ClubFilter) => void;
  onOpenClub: (club: ClubApprovalItem) => void;
}

export default function ClubApprovalCards({
  clubs,
  summary,
  filterCounts,
  activeFilter,
  onFilterChange,
  onOpenClub,
}: ClubApprovalCardsProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Card
          className={`border-green-300 bg-green-50 cursor-pointer transition-colors ${
            activeFilter === "approved" ? "ring-2 ring-green-300" : "hover:bg-green-100"
          }`}
          role="button"
          tabIndex={0}
          onClick={() => onFilterChange("approved")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onFilterChange("approved");
            }
          }}
        >
          <CardContent className="flex items-center justify-center gap-4 py-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Users className="h-7 w-7" />
            </div>
            <div className="space-y-1 text-left">
              <p className="text-base font-semibold leading-tight text-green-700">Approved Clubs</p>
              <p className="text-4xl font-bold leading-none text-green-700">{summary.approvedClubs}</p>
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
                <span
                  className={`ml-1.5 inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold leading-none ${
                    activeFilter === filter
                      ? filterCountStyles[filter].active
                      : filterCountStyles[filter].inactive
                  }`}
                >
                  {filterCounts[filter]}
                </span>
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
                    {club.logoUrl ? (
                      <img
                        src={club.logoUrl}
                        alt={club.name + " logo"}
                        className="h-12 w-12 shrink-0 rounded-full border border-university-accent/25 bg-white object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="h-12 w-12 shrink-0 rounded-full border border-university-accent/25 bg-university-accent/5" />
                    )}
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