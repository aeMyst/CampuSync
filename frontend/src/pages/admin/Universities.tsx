import AccentColourPill from "@/components/admin/AccentColourPill";
import type { AdminTableColumn } from "@/components/admin/AdminTable";
import AdminTable from "@/components/admin/AdminTable";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, ChevronDown, Filter, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUniversities, updateUniversity } from "@/api/university/universityApi";
import type { UniversityApprovalStatus, UniversityListItem } from "@/types/university";

type SortOption = "university-az" | "university-za";

type FilterOption = "all" | "PENDING" | "APPROVED" | "DENIED";

const triggerClass = "h-12 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";

const dropdownContentClass = "min-w-[10rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";

const dropdownItemClass = "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";

const SORT_LABELS: Record<SortOption, string> = {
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
  PENDING: "bg-amber-500 text-white",
  DENIED: "bg-red-600 text-white",
};

const STATUS_LABELS: Record<UniversityApprovalStatus, string> = {
  APPROVED: "Active",
  PENDING: "Pending",
  DENIED: "Denied",
};

export default function Universities() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("university-az");
  const [filter, setFilter] = useState<FilterOption>("all");

  const queryClient = useQueryClient();

  const { data: universities = [] } = useQuery({
    queryKey: ["universities"],
    queryFn: () => getUniversities(),
  });

  const updateColourMutation = useMutation({
    mutationFn: ({ id, color }: { id: string; color: string }) => updateUniversity(id, { color }),
    // Refetch the list so the pill displays the server-confirmed value rather
    // than the optimistic local state, guarding against any backend rejection.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["universities"] }),
  });

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result: UniversityListItem[] = universities.filter((row) => {
      if (filter !== "all" && row.approvalStatus !== filter) return false;
      if (!q) return true;
      return row.universityName.toLowerCase().includes(q) || row.emailDomain.toLowerCase().includes(q);
    });

    result = [...result].sort((a, b) => {
      if (sort === "university-az") return a.universityName.localeCompare(b.universityName);
      return b.universityName.localeCompare(a.universityName);
    });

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
    <div className="flex h-full flex-col overflow-y-auto p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Universities</h1>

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
                Sort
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={triggerClass}
              >
                <Filter className="h-4 w-4" />
                Filter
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
    </div>
  );
}
