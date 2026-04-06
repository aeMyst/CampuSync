import type { AdminTableColumn } from "@/components/admin/AdminTable";
import AdminTable from "@/components/admin/AdminTable";
import RequestApprovalButton from "@/components/admin/RequestApprovalButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUniversities } from "@/api/university/universityApi";
import type { UniversityListItem } from "@/types/university";

const triggerClass = "h-12 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";

const dropdownContentClass = "min-w-[10rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";

const dropdownItemClass = "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";

type SortOption = "date-newest" | "date-oldest" | "university-az" | "university-za";

const SORT_LABELS: Record<SortOption, string> = {
  "date-newest": "Date (Newest)",
  "date-oldest": "Date (Oldest)",
  "university-az": "University Name (A-Z)",
  "university-za": "University Name (Z-A)",
};

export default function Requests() {
  const queryClient = useQueryClient();
  const { data: pendingUniversities = [] } = useQuery({
    queryKey: ["universities", "PENDING"],
    queryFn: () => getUniversities("PENDING"),
  });

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("date-newest");

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result: UniversityListItem[] = pendingUniversities.filter((row) => {
      if (!q) return true;
      return row.universityName.toLowerCase().includes(q) || row.emailDomain.toLowerCase().includes(q);
    });

    result = [...result].sort((a, b) => {
      switch (sort) {
        case "date-newest":
          return new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime();
        case "date-oldest":
          return new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime();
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
      render: (value) => value ? new Date(value as string).toLocaleDateString() : "—",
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
          onSuccess={() => {
            void queryClient.invalidateQueries({ queryKey: ["universities"] });
          }}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Requests</h1>

      <div className="flex min-h-0 flex-1 flex-col gap-6">
        <div className="flex w-full items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search Universities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-full border-2 border-admin-accent bg-background pl-11 pr-4 shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={triggerClass}
              >
                <ArrowUpDown className="h-4 w-4" />
                {SORT_LABELS[sort]}
                <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className={dropdownContentClass}
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                <DropdownMenuItem
                  key={opt}
                  className={dropdownItemClass}
                  onClick={() => setSort(opt)}
                >
                  {SORT_LABELS[opt]}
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
    </div>
  );
}
