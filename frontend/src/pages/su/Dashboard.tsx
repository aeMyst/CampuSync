import { useEffect, useState } from "react";
import AnnouncementForm from "@/components/su/AnnouncementForm";
import AnnouncementPreview from "@/components/su/AnnouncementPreview";
import ClubApprovalForm, {
  type ClubApprovalFormPayload,
} from "@/components/su/ClubApprovalForm";
import ClubApprovalCards from "@/components/su/ClubApprovalCards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  deleteAnnouncementAsync,
  fetchAnnouncementBuckets,
  fetchClubApprovals,
  filterClubApprovals,
  postAnnouncementAsync,
  saveAnnouncementDraftAsync,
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
import { getClubTags } from "@/api/club/clubApi";

type DashboardTab = "club-approvals" | "announcements";

export default function Dashboard() {
  const [clubs, setClubs] = useState<ClubApprovalItem[]>([]);
  const [clubSummary, setClubSummary] = useState<ClubApprovalSummary>({
    approvedClubs: 0,
    pendingRequests: 0,
  });
  const [clubFilter, setClubFilter] = useState<ClubFilter>("all");
  const [selectedClub, setSelectedClub] = useState<ClubApprovalItem | null>(
    null,
  );

  const [announcements, setAnnouncements] = useState<AnnouncementBuckets>({
    drafts: [],
    upcoming: [],
    published: [],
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

        const clubData = await fetchClubApprovals(suMembership.suId);
        const summaryData: ClubApprovalSummary = {
          approvedClubs: clubData.filter(
            (c) => c.approvalStatus === "approved",
          ).length,
          pendingRequests: clubData.filter(
            (c) => c.approvalStatus === "pending",
          ).length,
        };
        const announcementData = await fetchAnnouncementBuckets(
          suMembership.suId,
        );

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

  const filterCounts: Record<ClubFilter, number> = {
    all: clubs.length,
    approved: clubs.filter((c) => c.approvalStatus === "approved").length,
    pending: clubs.filter((c) => c.approvalStatus === "pending").length,
    rejected: clubs.filter((c) => c.approvalStatus === "rejected").length,
  };

  const refreshClubData = async () => {
    if (!suId) return;
    const clubData = await fetchClubApprovals(suId);
    const summaryData: ClubApprovalSummary = {
      approvedClubs: clubData.filter((c) => c.approvalStatus === "approved")
        .length,
      pendingRequests: clubData.filter((c) => c.approvalStatus === "pending")
        .length,
    };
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
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className={`border-university-accent ${activeTab === "club-approvals" ? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white" : "bg-white text-university-accent hover:bg-university-accent/10 hover:text-university-accent"}`}
              onClick={() => setActiveTab("club-approvals")}
            >
              Club Approvals
            </Button>
            <Button
              type="button"
              variant="outline"
              className={`border-university-accent ${activeTab === "announcements" ? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white" : "bg-white text-university-accent hover:bg-university-accent/10 hover:text-university-accent"}`}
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
              filterCounts={filterCounts}
              activeFilter={clubFilter}
              onFilterChange={setClubFilter}
              onOpenClub={async (club) => {
                try {
                  const { tags } = await getClubTags(club.id);
                  setSelectedClub({
                    ...club,
                    categories: tags.map((t) => t.name),
                  });
                } catch {
                  setSelectedClub(club);
                }
              }}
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
              onDeleteAnnouncement={(announcement) => {
                void (async () => {
                  if (!suId) return;
                  try {
                    await deleteAnnouncementAsync(suId, announcement.id);
                  } finally {
                    await refreshAnnouncementData();
                  }
                })();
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
          onSaveDraft={(payload) => {
            void (async () => {
              if (!suId) return;
              await saveAnnouncementDraftAsync(suId, payload);
              await refreshAnnouncementData();
            })();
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
