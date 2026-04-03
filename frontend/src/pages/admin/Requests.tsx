import type { AdminTableColumn } from "@/components/admin/AdminTable";
import AdminTable from "@/components/admin/AdminTable";
import RequestApprovalButton from "@/components/admin/RequestApprovalButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";

type RequestRow = {
  id: string;
  university: string;
  domain: string;
  primaryEmail: string;
  representativeEmail: string;
  dateRequested: string;
};

const triggerClass =
  "h-12 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";

const dropdownContentClass =
  "min-w-[10rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";

const dropdownItemClass =
  "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";

type SortOption = "date-newest" | "date-oldest" | "university-az" | "university-za";

const SORT_LABELS: Record<SortOption, string> = {
  "date-newest": "Date Requested (Newest)",
  "date-oldest": "Date Requested (Oldest)",
  "university-az": "University Name (A-Z)",
  "university-za": "University Name (Z-A)",
};

function parseDate(s: string): number {
  return new Date(s).getTime();
}

export default function Requests() {
  // TODO: replace with actual requests from API once set up
  const [requests, setRequests] = useState<RequestRow[]>([
    { id: "0", university: "University of Calgary", domain: "@ucalgary.ca", primaryEmail: "suuc@ucalgary.ca", representativeEmail: "jdoe@ucalgary.ca", dateRequested: "April 20, 2025" },
    { id: "1", university: "University of British Columbia", domain: "@student.ubc.ca", primaryEmail: "club@student.ubc.ca", representativeEmail: "rep@student.ubc.ca", dateRequested: "April 18, 2025" },
    { id: "2", university: "University of Toronto", domain: "@utoronto.ca", primaryEmail: "clubs@utoronto.ca", representativeEmail: "admin@utoronto.ca", dateRequested: "April 15, 2025" },
    { id: "3", university: "McGill University", domain: "@mcgill.ca", primaryEmail: "ssmu@mcgill.ca", representativeEmail: "contact@mcgill.ca", dateRequested: "April 12, 2025" },
    { id: "4", university: "University of Waterloo", domain: "@uwaterloo.ca", primaryEmail: "feds@uwaterloo.ca", representativeEmail: "info@uwaterloo.ca", dateRequested: "April 10, 2025" },
    { id: "5", university: "University of Alberta", domain: "@ualberta.ca", primaryEmail: "su@ualberta.ca", representativeEmail: "rep@ualberta.ca", dateRequested: "April 8, 2025" },
    { id: "6", university: "Simon Fraser University", domain: "@sfu.ca", primaryEmail: "sfss@sfu.ca", representativeEmail: "clubs@sfu.ca", dateRequested: "April 5, 2025" },
    { id: "7", university: "Western University", domain: "@uwo.ca", primaryEmail: "usc@uwo.ca", representativeEmail: "admin@uwo.ca", dateRequested: "April 2, 2025" },
  ]);

  // TODO: replace local filtering with API query params once set up
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("date-newest");

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = requests.filter((row) => {
      if (!q) return true;
      return (
        row.university.toLowerCase().includes(q) ||
        row.domain.toLowerCase().includes(q) ||
        row.primaryEmail.toLowerCase().includes(q) ||
        row.representativeEmail.toLowerCase().includes(q)
      );
    });

    result = [...result].sort((a, b) => {
      switch (sort) {
        case "date-newest":
          return parseDate(b.dateRequested) - parseDate(a.dateRequested);
        case "date-oldest":
          return parseDate(a.dateRequested) - parseDate(b.dateRequested);
        case "university-az":
          return a.university.localeCompare(b.university);
        case "university-za":
          return b.university.localeCompare(a.university);
        default:
          return 0;
      }
    });

    return result;
  }, [requests, search, sort]);

  const columns: AdminTableColumn<RequestRow>[] = [
    { key: "university", header: "University" },
    { key: "domain", header: "Domain" },
    { key: "primaryEmail", header: "Primary Email" },
    { key: "representativeEmail", header: "Representative Email" },
    { key: "dateRequested", header: "Date Requested" },
    {
      key: "approve",
      header: "Approve?",
      width: "narrow",
      align: "center",
      // TODO: set up API calls for approve/decline once connected
      render: (_value, row) => (
        <RequestApprovalButton
          universityName={row.university}
          onApprove={(_accent) => {
            // TODO: pass accent when adding university via API
            setRequests((prev) => prev.filter((r) => r.id !== row.id));
          }}
          onDecline={() =>
            setRequests((prev) => prev.filter((r) => r.id !== row.id))
          }
        />
      ),
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      {/* Page title */}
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
              <Button variant="outline" className={triggerClass}>
                <ArrowUpDown className="h-4 w-4" />
                Sort
                <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={dropdownContentClass}>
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
