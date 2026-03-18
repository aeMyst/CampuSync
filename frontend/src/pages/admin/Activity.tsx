import ActivityFeedItem from "@/components/admin/ActivityFeedItem";
import SearchFilterBar from "@/components/admin/SearchFilterBar";
import { Card, CardContent } from "@/components/ui/card";
import { BadgeMinus, Bell, Check, X } from "lucide-react";

export default function Activity() {
  // TODO: replace with actual activity data from API once connected
  const activityItems = [
    {
      icon: <Check />,
      title: "University Approved",
      universityName: "University of Waterloo",
      timestamp: "2 hours ago",
    },
    {
      icon: <Bell />,
      title: "New Request Submitted",
      universityName: "University of Waterloo",
      timestamp: "3 hours ago",
    },
    {
      icon: <Check />,
      title: "University Approved",
      universityName: "University of Toronto",
      timestamp: "4 hours ago",
    },
    {
      icon: <X />,
      title: "University Declined",
      universityName: "University of Pokemon",
      timestamp: "1 day ago",
    },
    {
      icon: <Bell />,
      title: "New Request Submitted",
      universityName: "University of Toronto",
      timestamp: "1 day ago",
    },
    {
      icon: <BadgeMinus />,
      title: "Domain Deactivated",
      universityName: "Mount Royal University",
      timestamp: "1 day ago",
    },
    {
      icon: <Check />,
      title: "University Approved",
      universityName: "McGill University",
      timestamp: "2 days ago",
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto p-6">
      {/* Page title */}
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
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
              {activityItems.map((item, index) => (
                <ActivityFeedItem
                  key={`${item.universityName}-${item.timestamp}-${index}`}
                  icon={item.icon}
                  title={item.title}
                  universityName={item.universityName}
                  timestamp={item.timestamp}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
