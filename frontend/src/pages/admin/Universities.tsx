import AccentColourPill from "@/components/admin/AccentColourPill";
import type { AdminTableColumn } from "@/components/admin/AdminTable";
import AdminTable from "@/components/admin/AdminTable";
import StatusBadge from "@/components/admin/StatusBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, ChevronDown, Filter, Search } from "lucide-react";
import { useMemo, useState } from "react";

type Status = "Active" | "Deactivated";

type UniversityRow = {
  id: number;
  university: string;
  domain: string;
  primaryEmail: string;
  representative: string;
  activeSince: string;
  clubCount: string;
  accent: string;
  status: Status;
};

type SortOption =
  | "university-az"
  | "university-za"
  | "joined-newest"
  | "joined-oldest"
  | "club-high"
  | "club-low";

type FilterOption = "all" | "active" | "deactivated";

const triggerClass =
  "h-12 min-w-[8.5rem] rounded-full border-2 border-admin-accent bg-background px-6 text-admin-accent outline-none transition-all duration-200 hover:bg-admin-accent hover:text-white focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/30 focus-visible:ring-offset-0 data-[state=open]:bg-admin-accent data-[state=open]:text-white";

const dropdownContentClass =
  "min-w-[10rem] rounded-xl border-2 border-admin-accent/30 bg-popover p-1.5 shadow-lg";

const dropdownItemClass =
  "cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors focus:bg-admin-accent/10 focus:text-admin-accent data-[highlighted]:bg-admin-accent/10 data-[highlighted]:text-admin-accent";

const SORT_LABELS: Record<SortOption, string> = {
  "university-az": "University Name (A-Z)",
  "university-za": "University Name (Z-A)",
  "joined-newest": "Joined Date (Newest)",
  "joined-oldest": "Joined Date (Oldest)",
  "club-high": "Club Count (High to Low)",
  "club-low": "Club Count (Low to High)",
};

const FILTER_LABELS: Record<FilterOption, string> = {
  all: "All",
  active: "Active",
  deactivated: "Deactivated",
};

function parseDate(s: string): number {
  return new Date(s).getTime();
}

export default function Universities() {
  // TODO: replace with actual university data from API once connected
  const [universities, setUniversities] = useState<UniversityRow[]>([
    { id: 0, university: "Pikachu", domain: "@pikachu", primaryEmail: "club@pikachu", representative: "ash@pikachu", activeSince: "April 20, 2025", clubCount: "25", accent: "#EF6F6C", status: "Active" },
    { id: 1, university: "Charizard", domain: "@charizard", primaryEmail: "club@charizard", representative: "leon@charizard", activeSince: "January 15, 2024", clubCount: "156", accent: "#A4B0FF", status: "Deactivated" },
    { id: 2, university: "Bulbasaur", domain: "@bulbasaur", primaryEmail: "club@bulbasaur", representative: "oak@bulbasaur", activeSince: "September 1, 2025", clubCount: "42", accent: "#F5BA7E", status: "Active" },
    { id: 3, university: "Mewtwo", domain: "@mewtwo", primaryEmail: "club@mewtwo", representative: "giovanni@mewtwo", activeSince: "March 10, 2023", clubCount: "1", accent: "#3348FF", status: "Active" },
    { id: 4, university: "Eevee", domain: "@eevee", primaryEmail: "club@eevee", representative: "misty@eevee", activeSince: "November 22, 2024", clubCount: "8", accent: "#D5C0FF", status: "Active" },
    { id: 5, university: "Snorlax", domain: "@snorlax", primaryEmail: "club@snorlax", representative: "brock@snorlax", activeSince: "June 5, 2024", clubCount: "143", accent: "#EF6F6C", status: "Deactivated" },
    { id: 6, university: "Gengar", domain: "@gengar", primaryEmail: "club@gengar", representative: "agatha@gengar", activeSince: "August 12, 2025", clubCount: "94", accent: "#A4B0FF", status: "Active" },
    { id: 7, university: "Dragonite", domain: "@dragonite", primaryEmail: "club@dragonite", representative: "lance@dragonite", activeSince: "February 28, 2023", clubCount: "149", accent: "#F5BA7E", status: "Active" },
    { id: 8, university: "Lucario", domain: "@lucario", primaryEmail: "club@lucario", representative: "riley@lucario", activeSince: "October 3, 2024", clubCount: "448", accent: "#3348FF", status: "Active" },
    { id: 9, university: "Greninja", domain: "@greninja", primaryEmail: "club@greninja", representative: "ash@greninja", activeSince: "July 18, 2024", clubCount: "658", accent: "#D5C0FF", status: "Active" },
    { id: 10, university: "Umbreon", domain: "@umbreon", primaryEmail: "club@umbreon", representative: "karen@umbreon", activeSince: "May 2, 2023", clubCount: "197", accent: "#EF6F6C", status: "Active" },
    { id: 11, university: "Rayquaza", domain: "@rayquaza", primaryEmail: "club@rayquaza", representative: "wallace@rayquaza", activeSince: "December 1, 2024", clubCount: "384", accent: "#A4B0FF", status: "Active" },
    { id: 12, university: "Mimikyu", domain: "@mimikyu", primaryEmail: "club@mimikyu", representative: "aether@mimikyu", activeSince: "April 8, 2023", clubCount: "778", accent: "#F5BA7E", status: "Deactivated" },
    { id: 13, university: "Garchomp", domain: "@garchomp", primaryEmail: "club@garchomp", representative: "cynthia@garchomp", activeSince: "September 15, 2025", clubCount: "445", accent: "#3348FF", status: "Active" },
    { id: 14, university: "Sylveon", domain: "@sylveon", primaryEmail: "club@sylveon", representative: "valerie@sylveon", activeSince: "January 8, 2024", clubCount: "700", accent: "#D5C0FF", status: "Active" },
  ]);

  // TODO: replace local filtering with API query params once set up
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("university-az");
  const [filter, setFilter] = useState<FilterOption>("all");

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = universities.filter((row) => {
      if (filter === "active" && row.status !== "Active") return false;
      if (filter === "deactivated" && row.status !== "Deactivated") return false;
      if (!q) return true;
      return (
        row.university.toLowerCase().includes(q) ||
        row.domain.toLowerCase().includes(q) ||
        row.primaryEmail.toLowerCase().includes(q) ||
        row.representative.toLowerCase().includes(q)
      );
    });

    result = [...result].sort((a, b) => {
      switch (sort) {
        case "university-az":
          return a.university.localeCompare(b.university);
        case "university-za":
          return b.university.localeCompare(a.university);
        case "joined-newest":
          return parseDate(b.activeSince) - parseDate(a.activeSince);
        case "joined-oldest":
          return parseDate(a.activeSince) - parseDate(b.activeSince);
        case "club-high":
          return parseInt(b.clubCount, 10) - parseInt(a.clubCount, 10);
        case "club-low":
          return parseInt(a.clubCount, 10) - parseInt(b.clubCount, 10);
        default:
          return 0;
      }
    });

    return result;
  }, [universities, search, sort, filter]);

  const handleAccentChange = (id: number, hex: string) => {
    setUniversities((prev) =>
      prev.map((row) => (row.id === id ? { ...row, accent: hex } : row))
    );
  };

  const handleDeactivate = (id: number) => {
    setUniversities((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, status: "Deactivated" as Status } : row
      )
    );
  };

  const columns: AdminTableColumn<UniversityRow>[] = [
    { key: "university", header: "University" },
    { key: "domain", header: "Domain" },
    { key: "primaryEmail", header: "Primary Email" },
    { key: "representative", header: "Representative" },
    { key: "activeSince", header: "Active Since" },
    { key: "clubCount", header: "Club Count", width: "compact", align: "center" },
    {
      key: "accent",
      header: "Accent",
      width: "narrow",
      align: "center",
      render: (value, row) => (
        <AccentColourPill
          colour={value as string}
          onChange={(hex) => handleAccentChange(row.id, hex)}
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "narrow",
      align: "center",
      render: (value, row) => (
        <StatusBadge
          status={value as Status}
          universityName={row.university}
          onDeactivate={() => handleDeactivate(row.id)}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      {/* Page title */}
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        Universities
      </h1>

      <div className="flex min-h-0 flex-1 flex-col gap-6">
        {/* TODO: wire up search input to filter universities table once API is set up */}
        {/* TODO: implement sort options once API is set up */}
        {/* TODO: implement filter options once API is set up */}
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className={triggerClass}>
                <Filter className="h-4 w-4" />
                Filter
                <ChevronDown className="ml-1 h-4 w-4 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={dropdownContentClass}>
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
