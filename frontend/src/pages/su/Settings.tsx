import {
  Card,
  CardContent,
} from "@/components/ui/card";

export default function Settings() {
  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-university-accent">Student Union Settings</h1>
        <p className="mt-2 text-gray-600">
          Review student union contact details and operating preferences for club
          approvals and announcements.
        </p>
      </div>

      <Card className="border-university-accent/15">
        <CardContent>
          <div className="rounded-3xl border-2 border-university-accent/60 bg-university-accent/10 p-6 md:p-8">
            <div className="space-y-6 max-h-[34rem] overflow-y-auto pr-2">
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}