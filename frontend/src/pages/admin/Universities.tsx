import AccentColourPill from "@/components/admin/AccentColourPill";
import type { AdminTableColumn } from "@/components/admin/AdminTable";
import AdminTable from "@/components/admin/AdminTable";
import StatusBadge from "@/components/admin/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

type Status = "Active" | "Deactivated";

type UniversityRow = {
  university: string;
  domain: string;
  primaryEmail: string;
  representative: string;
  activeSince: string;
  clubCount: string;
  accent: string;
  status: Status;
};

const ACCENT_COLOURS = ["#EF6F6C", "#A4B0FF", "#F5BA7E", "#3348FF", "#D5C0FF"];

export default function Universities() {
  // TODO: replace with actual university data from API once connected
  const [universities, setUniversities] = useState<UniversityRow[]>([
    { university: "University of Calgary", domain: "@ucalgary.ca", primaryEmail: "suuc@ucalgary.ca", representative: "jdoe@ucalgary.ca", activeSince: "April 20, 2025", clubCount: "111", accent: "#EF6F6C", status: "Active" },
    { university: "University of Calgary", domain: "@ucalgary.ca", primaryEmail: "suuc@ucalgary.ca", representative: "jdoe@ucalgary.ca", activeSince: "April 20, 2025", clubCount: "111", accent: "#A4B0FF", status: "Deactivated" },
    ...Array.from({ length: 7 }, (_, i) => ({
      university: "University of Calgary",
      domain: "@ucalgary.ca",
      primaryEmail: "suuc@ucalgary.ca",
      representative: "jdoe@ucalgary.ca",
      activeSince: "April 20, 2025",
      clubCount: "111",
      accent: ACCENT_COLOURS[(i + 2) % ACCENT_COLOURS.length],
      status: "Active" as Status,
    })),
  ]);

  const handleAccentChange = (index: number, hex: string) => {
    setUniversities((prev) =>
      prev.map((row, i) => (i === index ? { ...row, accent: hex } : row))
    );
  };

  const handleDeactivate = (index: number) => {
    setUniversities((prev) =>
      prev.map((row, i) => (i === index ? { ...row, status: "Deactivated" as Status } : row))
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
      render: (value, _, rowIndex) => (
        <AccentColourPill
          colour={value as string}
          onChange={(hex) => handleAccentChange(rowIndex, hex)}
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "narrow",
      align: "center",
      render: (value, row, rowIndex) => (
        <StatusBadge
          status={value as Status}
          universityName={row.university}
          onDeactivate={() => handleDeactivate(rowIndex)}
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
        {/* Placeholder: Search bar will go here - "Search Universities..." input with Sort and Filter dropdown buttons */}
        <div className="flex min-h-12 items-center justify-center rounded-lg border-2 border-dashed border-admin-accent/40 bg-muted/30 py-4 text-sm text-muted-foreground">
          TODO: Search bar — Search Universities... input with Sort and Filter controls
        </div>

        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-admin-accent/20 p-0 shadow-sm">
          <CardContent className="flex flex-1 flex-col overflow-hidden p-0">
            <AdminTable
              columns={columns}
              data={universities}
              keyExtractor={(_, index) => `university-${index}`}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
