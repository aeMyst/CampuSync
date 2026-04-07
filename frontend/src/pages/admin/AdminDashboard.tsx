import { useAuth } from "@/context/AuthContext";
import AccentColourPill from "@/components/admin/AccentColourPill";
import ActivityFeedItem from "@/components/admin/ActivityFeedItem";
import type { AdminTableColumn } from "@/components/admin/AdminTable";
import AdminTable from "@/components/admin/AdminTable";
import RequestApprovalButton from "@/components/admin/RequestApprovalButton";
import StatCard from "@/components/admin/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUniversities, updateUniversity } from "@/api/university/universityApi";
import type { UniversityApprovalStatus, UniversityListItem } from "@/types/university";
import { ArrowUpDown, BadgeMinus, Bell, Check, ChevronDown, Filter, GraduationCap, Hourglass, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useActivityLog } from "@/hooks/activity/useActivityLog";
import type { ActivityType } from "@/types/activity";
import { formatDistanceToNow } from "date-fns";

// ─── Shared style constants ──────────────────────────────────────────────────
const triggerClass = "h-12 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";
const dropdownContentClass = "min-w-[10rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";
const dropdownItemClass = "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";
const searchInputClass = "h-12 w-full rounded-full border-2 border-admin-accent bg-background pl-11 pr-4 shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0";

// ─── Universities tab ─────────────────────────────────────────────────────────
type UniSortOption = "university-az" | "university-za";
type FilterOption = "all" | "PENDING" | "APPROVED" | "DENIED";

const UNI_SORT_LABELS: Record<UniSortOption, string> = {
  "university-az": "University Name (A-Z)",
  "university-za": "University Name (Z-A)",
};

const FILTER_LABELS: Record<FilterOption, string> = {
  all: "All",
  PENDING: "Pending",
  APPROVED: "Approved",
  DENIED: "Denied",
};

const STATUS_STYLES: Record<UniversityApprovalStatus, string> = {
  APPROVED: "bg-green-600 text-white",
  PENDING: "bg-pending text-white",
  DENIED: "bg-red-600 text-white",
};

const STATUS_LABELS: Record<UniversityApprovalStatus, string> = {
  APPROVED: "Active",
  PENDING: "Pending",
  DENIED: "Denied",
};

function UniversitiesTab() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<UniSortOption>("university-az");
  const [filter, setFilter] = useState<FilterOption>("all");

  const queryClient = useQueryClient();

  const { data: universities = [] } = useQuery({
    queryKey: ["universities"],
    queryFn: () => getUniversities(),
  });

  const updateColourMutation = useMutation({
    mutationFn: ({ id, color }: { id: string; color: string }) => updateUniversity(id, { color }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["universities"] }),
  });

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result: UniversityListItem[] = universities.filter((row) => {
      if (filter !== "all" && row.approvalStatus !== filter) return false;
      if (!q) return true;
      return row.universityName.toLowerCase().includes(q) || row.emailDomain.toLowerCase().includes(q);
    });
    result = [...result].sort((a, b) => (sort === "university-az" ? a.universityName.localeCompare(b.universityName) : b.universityName.localeCompare(a.universityName)));
    return result;
  }, [universities, search, sort, filter]);

  const columns: AdminTableColumn<UniversityListItem>[] = [
    { key: "universityName", header: "University" },
    { key: "emailDomain", header: "Domain" },
    {
      key: "approvalStatus",
      header: "Status",
      width: "narrow",
      align: "center",
      render: (value) => {
        const status = value as UniversityApprovalStatus;
        return <span className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-xs font-bold ${STATUS_STYLES[status]}`}>{STATUS_LABELS[status]}</span>;
      },
    },
    {
      key: "id",
      header: "Accent",
      width: "narrow",
      align: "center",
      render: (_, row) => (
        <AccentColourPill
          colour={row.color ?? "#3348FF"}
          onChange={(hex) => updateColourMutation.mutate({ id: row.id, color: hex })}
        />
      ),
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="flex w-full items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search Universities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={searchInputClass}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={triggerClass}
            >
              <ArrowUpDown className="h-4 w-4" />
              {UNI_SORT_LABELS[sort]}
              <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={dropdownContentClass}
          >
            {(Object.keys(UNI_SORT_LABELS) as UniSortOption[]).map((opt) => (
              <DropdownMenuItem
                key={opt}
                className={dropdownItemClass}
                onClick={() => setSort(opt)}
              >
                {UNI_SORT_LABELS[opt]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={triggerClass}
            >
              <Filter className="h-4 w-4" />
              {FILTER_LABELS[filter]}
              <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={dropdownContentClass}
          >
            {(Object.keys(FILTER_LABELS) as FilterOption[]).map((opt) => (
              <DropdownMenuItem
                key={opt}
                className={dropdownItemClass}
                onClick={() => setFilter(opt)}
              >
                {FILTER_LABELS[opt]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-admin-accent/20 p-0 shadow-sm">
        <CardContent className="flex flex-1 flex-col overflow-hidden p-0">
          <AdminTable
            columns={columns}
            data={filteredAndSorted}
            keyExtractor={(row) => `university-${row.id}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Pending Requests tab ─────────────────────────────────────────────────────
type ReqSortOption = "date-newest" | "date-oldest" | "university-az" | "university-za";

const REQ_SORT_LABELS: Record<ReqSortOption, string> = {
  "date-newest": "Date (Newest)",
  "date-oldest": "Date (Oldest)",
  "university-az": "University Name (A-Z)",
  "university-za": "University Name (Z-A)",
};

function PendingRequestsTab() {
  const queryClient = useQueryClient();
  const { data: pendingUniversities = [] } = useQuery({
    queryKey: ["universities", "PENDING"],
    queryFn: () => getUniversities("PENDING"),
  });

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ReqSortOption>("date-newest");

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result: UniversityListItem[] = pendingUniversities.filter((row) => {
      if (!q) return true;
      return row.universityName.toLowerCase().includes(q) || row.emailDomain.toLowerCase().includes(q);
    });
    result = [...result].sort((a, b) => {
      switch (sort) {
        case "date-newest":
          return new Date(b.requestedAt ?? 0).getTime() - new Date(a.requestedAt ?? 0).getTime();
        case "date-oldest":
          return new Date(a.requestedAt ?? 0).getTime() - new Date(b.requestedAt ?? 0).getTime();
        case "university-az":
          return a.universityName.localeCompare(b.universityName);
        case "university-za":
          return b.universityName.localeCompare(a.universityName);
        default:
          return 0;
      }
    });
    return result;
  }, [pendingUniversities, search, sort]);

  const columns: AdminTableColumn<UniversityListItem>[] = [
    { key: "universityName", header: "University" },
    { key: "emailDomain", header: "Domain" },
    {
      key: "requestedAt",
      header: "Requested",
      render: (value) => (value ? new Date(value as string).toLocaleDateString() : "—"),
    },
    {
      key: "approvalStatus",
      header: "Approve?",
      width: "narrow",
      align: "center",
      render: (_value, row) => (
        <RequestApprovalButton
          universityId={row.id}
          universityName={row.universityName}
          requestedUserEmail={row.requestedUserEmail}
          color={row.color}
          onSuccess={() => {
            void queryClient.invalidateQueries({ queryKey: ["universities"] });
            void queryClient.invalidateQueries({ queryKey: ["activityLog"] });
          }}
        />
      ),
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="flex w-full items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search Universities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={searchInputClass}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={triggerClass}
            >
              <ArrowUpDown className="h-4 w-4" />
              {REQ_SORT_LABELS[sort]}
              <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={dropdownContentClass}
          >
            {(Object.keys(REQ_SORT_LABELS) as ReqSortOption[]).map((opt) => (
              <DropdownMenuItem
                key={opt}
                className={dropdownItemClass}
                onClick={() => setSort(opt)}
              >
                {REQ_SORT_LABELS[opt]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-admin-accent/20 p-0 shadow-sm">
        <CardContent className="flex flex-1 flex-col overflow-hidden p-0">
          <AdminTable
            columns={columns}
            data={filteredAndSorted}
            keyExtractor={(row) => `request-${row.id}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Activity feed helpers ────────────────────────────────────────────────────
const ACTIVITY_TITLES: Record<ActivityType, string> = {
  UNIVERSITY_REQUESTED: "New Request Submitted",
  UNIVERSITY_APPROVED: "University Approved",
  UNIVERSITY_DENIED: "University Declined",
  CLUB_REQUESTED: "Club Request Submitted",
  CLUB_APPROVED: "Club Approved",
  CLUB_DENIED: "Club Declined",
  STUDENT_UNION_CREATED: "Student Union Created",
};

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

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { data: allUniversities = [] } = useQuery({
    queryKey: ["universities"],
    queryFn: () => getUniversities(),
  });
  const { data: pendingUniversities = [] } = useQuery({
    queryKey: ["universities", "PENDING"],
    queryFn: () => getUniversities("PENDING"),
  });
  const { data: activityPage, isLoading: activityLoading } = useActivityLog(0, 10);

  const totalCount = allUniversities.filter((u) => u.approvalStatus === "APPROVED").length;
  const pendingCount = pendingUniversities.length;
  const { logout } = useAuth();

  return (
    <div className="h-full overflow-y-auto p-6 lg:overflow-hidden">
      <div className="grid min-h-min grid-cols-1 gap-6 lg:h-full lg:grid-cols-[1fr_1fr] lg:grid-rows-1 lg:gap-20">
        {/* Left column: stat cards + university tabs */}
        <div className="order-1 flex min-h-0 flex-col gap-6 overflow-hidden lg:order-1">
          {/* Stat cards row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              label="Total Universities"
              value={totalCount}
              icon={<GraduationCap />}
            />
            <StatCard
              label="Pending Requests"
              value={pendingCount}
              icon={<Hourglass />}
            />
          </div>

          {/* University tab switcher */}
          <Tabs
            defaultValue="universities"
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <TabsList className="mb-4 shrink-0 self-start">
              <TabsTrigger value="universities">Universities</TabsTrigger>
              <TabsTrigger value="pending">Pending Requests</TabsTrigger>
            </TabsList>
            <TabsContent
              value="universities"
              className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <UniversitiesTab />
            </TabsContent>
            <TabsContent
              value="pending"
              className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <PendingRequestsTab />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right column: Recent Platform Activity feed */}
        <div className="order-2 flex min-h-0 flex-col gap-4 lg:order-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Recent Platform Activity</h1>
            <Link
              to="/admin/activity"
              className="text-sm text-admin-accent hover:underline"
            >
              View all activity →
            </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-2 rounded-full border border-admin-accent px-4 py-1.5 text-sm text-admin-accent hover:bg-admin-accent hover:text-white transition-colors cursor-pointer"
                >
                  Log Out
                </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-gray-200">
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-3">
                {activityLoading && (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-lg bg-gray-100"
                    />
                  ))
                )}
                {!activityLoading && activityPage?.content.map((item) => (
                  <ActivityFeedItem
                    key={item.id}
                    icon={activityIcon(item.activityType)}
                    activityType={item.activityType}
                    title={ACTIVITY_TITLES[item.activityType]}
                    subtitle={item.targetName}
                    detail={item.universityName !== item.targetName ? (item.universityName ?? undefined) : undefined}
                    timestamp={formatDistanceToNow(new Date(item.occurredAt), { addSuffix: true })}
                  />
                ))}
                {!activityLoading && activityPage?.content.length === 0 && (
                  <p className="text-center text-sm text-gray-500">No activity yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
