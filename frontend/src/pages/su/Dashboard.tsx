import { useEffect, useState } from "react";
import AnnouncementForm from "@/components/su/AnnouncementForm";
import AnnouncementPreview from "@/components/su/AnnouncementPreview";
import ClubApprovalForm, {
  type ClubApprovalFormPayload,
} from "@/components/su/ClubApprovalForm";
import ClubApprovalCards from "@/components/su/ClubApprovalCards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  fetchAnnouncementBuckets,
  fetchClubApprovals,
  fetchClubSummary,
  filterClubApprovals,
  postAnnouncementAsync,
  setClubApprovalStatus,
} from "@/services/suService";
import {
  type AnnouncementBuckets,
  type AnnouncementItem,
  type ClubApprovalItem,
  type ClubApprovalSummary,
  type ClubFilter,
} from "@/types/su";

import { getMemberships } from "@/api/user/userApi";

type DashboardTab = "club-approvals" | "announcements";

export default function Dashboard() {
  const [clubs, setClubs] = useState<ClubApprovalItem[]>([]);
  const [clubSummary, setClubSummary] = useState<ClubApprovalSummary>({
    totalClubs: 0,
    pendingRequests: 0,
  });
  const [clubFilter, setClubFilter] = useState<ClubFilter>("all");
  const [selectedClub, setSelectedClub] = useState<ClubApprovalItem | null>(
    null,
  );

  const [announcements, setAnnouncements] = useState<AnnouncementBuckets>({
    current: [],
    past: [],
  });
  const [isAnnouncementFormOpen, setIsAnnouncementFormOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementItem | null>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>("club-approvals");

  // fetching current user id for permissions
  const [suId, setSuId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const memberships = await getMemberships();
        const suMembership = memberships.suMemberships[0];
        if (!suMembership) return;

        setSuId(suMembership.suId);

        const [clubData, summaryData, announcementData] = await Promise.all([
          fetchClubApprovals(),
          fetchClubSummary(),
          fetchAnnouncementBuckets(suMembership.suId),
        ]);

        setClubs(clubData);
        setClubSummary(summaryData);
        setAnnouncements(announcementData);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      }
    };

    void load();
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const memberships = await getMemberships();
        const suMembership = memberships.suMemberships[0];
        if (!suMembership) return;

        setSuId(suMembership.suId);

        const [clubData, summaryData, announcementData] = await Promise.all([
          fetchClubApprovals(),
          fetchClubSummary(),
          fetchAnnouncementBuckets(suMembership.suId),
        ]);

        setClubs(clubData);
        setClubSummary(summaryData);
        setAnnouncements(announcementData);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      }
    };

    void load();
  }, []);

  const filteredClubs = filterClubApprovals(clubs, clubFilter);

  const refreshClubData = async () => {
    const [clubData, summaryData] = await Promise.all([
      fetchClubApprovals(),
      fetchClubSummary(),
    ]);
    setClubs(clubData);
    setClubSummary(summaryData);
  };

  const refreshAnnouncementData = async () => {
    if (!suId) return;
    const announcementData = await fetchAnnouncementBuckets(suId);
    setAnnouncements(announcementData);
  };

  const handleApprovalAction = (
    nextStatus: "approved" | "pending" | "rejected",
    payload: ClubApprovalFormPayload,
  ) => {
    void (async () => {
      await setClubApprovalStatus(payload.id, nextStatus);
      await refreshClubData();
    })();
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-university-accent">
          Student Union Dashboard
        </h1>
        <p className="mt-2 text-gray-600">
          Manage announcements, club approvals, and campus-wide activity from
          one place.
        </p>
      </div>

      <Card className="border-university-accent/15">
        <CardHeader className="space-y-4">
          <CardTitle className="text-xl text-university-accent">
            Management
          </CardTitle>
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
              onOpenClub={setSelectedClub}
            />
          ) : (
            <AnnouncementPreview
              announcements={announcements}
              onCreateAnnouncement={() => {
                setSelectedAnnouncement(null);
                setIsAnnouncementFormOpen(true);
              }}
              onEditAnnouncement={(announcement) => {
                setSelectedAnnouncement(announcement);
                setIsAnnouncementFormOpen(true);
              }}
            />
          )}
        </CardContent>
      </Card>

      {selectedClub && (
        <ClubApprovalForm
          club={selectedClub}
          onClose={() => setSelectedClub(null)}
          onApprove={(payload) => handleApprovalAction("approved", payload)}
          onDecline={(payload) => handleApprovalAction("rejected", payload)}
        />
      )}

      {isAnnouncementFormOpen && (
        <AnnouncementForm
          announcement={selectedAnnouncement}
          onClose={() => {
            setIsAnnouncementFormOpen(false);
            setSelectedAnnouncement(null);
          }}
          onPost={(payload) => {
            void (async () => {
              if (!suId) return;
              await postAnnouncementAsync(suId, payload);
              await refreshAnnouncementData();
            })();
          }}
        />
      )}
    </div>
  );
}
