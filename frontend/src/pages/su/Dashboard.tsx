import { useState } from "react";
import AnnouncementPreview from "@/components/su/AnnouncementPreview";
import ClubApprovalCards from "@/components/su/ClubApprovalCards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { filterClubApprovals, getClubApprovals, getClubSummary } from "@/services/suService";
import { type ClubApprovalItem, type ClubApprovalSummary, type ClubFilter } from "@/types/su";

type DashboardTab = "club-approvals" | "announcements";

export default function Dashboard() {
  const [clubs, setClubs] = useState<ClubApprovalItem[]>(() => getClubApprovals());
  const [clubSummary, setClubSummary] = useState<ClubApprovalSummary>(() => getClubSummary());
  const [clubFilter, setClubFilter] = useState<ClubFilter>("all");
  const [activeTab, setActiveTab] = useState<DashboardTab>("club-approvals");

  const filteredClubs = filterClubApprovals(clubs, clubFilter);

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-university-accent">Student Union Dashboard</h1>
        <p className="mt-2 text-gray-600">Manage announcements, club approvals, and campus-wide activity from one place.</p>
      </div>

      <Card className="border-university-accent/15">
        <CardHeader className="space-y-4">
          <CardTitle className="text-xl text-university-accent">Management</CardTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className={`border-university-accent ${
                activeTab === "club-approvals"
                  ? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                  : "bg-white text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
              }`}
              onClick={() => setActiveTab("club-approvals")}
            >
              Club Approvals
            </Button>
            <Button
              type="button"
              variant="outline"
              className={`border-university-accent ${
                activeTab === "announcements"
                  ? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                  : "bg-white text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
              }`}
              onClick={() => setActiveTab("announcements")}
            >
              Announcements
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === "club-approvals" ? (
            <ClubApprovalCards
              clubs={filteredClubs}
              summary={clubSummary}
              activeFilter={clubFilter}
              onFilterChange={setClubFilter}
              onOpenClub={() => {}}
            />
          ) : (
            <AnnouncementPreview />
          )}
        </CardContent>
      </Card>
    </div>
  );
}