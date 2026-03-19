import { Card, CardContent } from "@/components/ui/card";

export default function Universities() {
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

        {/* Placeholder: Universities table will go here -columns: University, Domain, Primary Email, Representative, Joined, Club Count, Accent, Status */}
        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-admin-accent/20 shadow-sm">
          <CardContent className="flex flex-1 flex-col overflow-hidden p-6">
            <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 py-12 text-sm text-muted-foreground">
              TODO: Universities table - University, Domain, Primary Email, Representative, Joined, Club Count, Accent, Status columns
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
