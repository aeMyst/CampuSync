import { Card, CardContent } from "@/components/ui/card";

export default function Requests() {
  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      {/* Page title */}
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Requests</h1>

      <div className="flex min-h-0 flex-1 flex-col gap-6">
        {/* Placeholder: Search bar + Sort button + Filter button will go here */}
        <div className="flex w-full items-center gap-3">
          // search bar
        </div>

        {/* Placeholder: Requests table will go here (University, Domain, Primary Email, Representative Email, Date Requested, Approve?) */}
        <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-admin-accent/20 p-0 shadow-sm">
          <CardContent className="flex flex-1 flex-col overflow-hidden p-0">
            // requests table
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
