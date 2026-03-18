import { Card, CardContent } from "@/components/ui/card";

export default function Activity() {
  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      {/* Page title - top-left, bold, matching mockup typography */}
      <h1 className="mb-6 shrink-0 text-2xl font-bold text-gray-900">
        Activity
      </h1>

      <div className="flex min-h-0 flex-1 flex-col gap-6">
        {/* Action row: search bar, sort, and filter controls */}
        <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex min-h-10 flex-1 items-center justify-center rounded-lg border-2 border-dashed border-admin-accent/40 bg-muted/30 py-2 text-sm text-muted-foreground">
            TODO: Search bar — "Search Universities..." input with magnifying glass icon
          </div>

          <div className="flex shrink-0 gap-3">
            <div className="flex h-10 min-w-[5rem] items-center justify-center rounded-lg border-2 border-dashed border-admin-accent/40 py-2 text-sm text-muted-foreground">
              TODO: Sort button
            </div>

            <div className="flex h-10 min-w-[5rem] items-center justify-center rounded-lg border-2 border-dashed border-admin-accent/40 py-2 text-sm text-muted-foreground">
              TODO: Filter button
            </div>
          </div>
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
