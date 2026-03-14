import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  type ClubApprovalItem,
  type ClubApprovalSummary,
  type ClubFilter,
} from "@/types/su";

const filters: ClubFilter[] = ["all", "approved", "pending", "rejected", "deactivated"];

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
  return "bg-amber-100 text-amber-700";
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
        <Card className="border-university-accent/20 bg-university-accent/5">
          <CardContent className="pt-5">
            <p className="text-sm font-medium text-university-accent">Total Clubs</p>
            <p className="text-3xl font-bold text-university-accent">{summary.totalClubs}</p>
          </CardContent>
        </Card>
        <Card className="border-university-accent/20 bg-university-accent/5">
          <CardContent className="pt-5">
            <p className="text-sm font-medium text-university-accent">Pending Requests</p>
            <p className="text-3xl font-bold text-university-accent">{summary.pendingRequests}</p>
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
                className={`capitalize border-university-accent ${
                  activeFilter === filter
                    ? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                    : "text-university-accent hover:bg-university-accent/10"
                }`}
                onClick={() => onFilterChange(filter)}
              >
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
                  className="rounded-lg border border-university-accent/25 p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="text-lg font-semibold text-gray-900">{club.name}</p>
                    <p className="text-sm text-gray-500">{club.acronym}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded px-3 py-1 text-xs font-semibold ${getStatusClass(club)}`}>
                      {getStatusLabel(club)}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      className="bg-university-accent text-white hover:bg-university-accent/90"
                      onClick={() => onOpenClub(club)}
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