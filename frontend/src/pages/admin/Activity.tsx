import SearchFilterBar from "@/components/admin/SearchFilterBar";
import { Card, CardContent } from "@/components/ui/card";

export default function Activity() {
  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      {/* Page title - top-left, bold, matching mockup typography */}
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        Activity
      </h1>

      <div className="flex min-h-0 flex-1 flex-col gap-6">
        {/* Action row: search bar, sort, and filter controls */}
        {/* TODO: wire up search input to filter activity feed once API is connected */}
        {/* TODO: implement sort options once API is connected */}
        {/* TODO: implement filter options once API is connected */}
        <div className="shrink-0">
          <SearchFilterBar />
        </div>

        {/* Activity feed - fills remaining space */}
        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-admin-accent/20 shadow-sm">
          <CardContent className="flex flex-1 flex-col overflow-hidden p-6">
            <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 py-8 text-sm text-muted-foreground">
              TODO: Activity feed — scrollable list of activity cards (e.g. University Approved, etc.)
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
