import ActivityFeedItem from "@/components/admin/ActivityFeedItem";
import PendingRequestsTable from "@/components/admin/PendingRequestsTable";
import StatCard from "@/components/admin/StatCard";
import { BadgeMinus, Bell, Check, ChevronRight, GraduationCap, Hourglass, X } from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  return (
    <div className="h-full overflow-y-auto p-6 lg:overflow-hidden">
      <div className="grid min-h-min grid-cols-1 gap-6 lg:h-full lg:grid-cols-[1fr_1fr] lg:grid-rows-1 lg:gap-20">
        {/* Left column: stat cards + pending requests table */}
        <div className="order-1 flex min-h-0 flex-col gap-6 overflow-hidden lg:order-1">
        {/* Stat cards row: Total Universities, Pending Requests */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            label="Total Universities"
            value={
              // TODO: replace with actual count once connected
              111
            }
            icon={<GraduationCap />}
          />
          <StatCard
            label="Pending Requests"
            value={
              // TODO: replace with actual count once connected
              11
            }
            icon={<Hourglass />}
          />
        </div>

        {/* Pending University Requests table with view all button */}
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="flex shrink-0 items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Pending University Requests</h1>
            <Link
              to="/admin/requests"
              className="flex items-center gap-1 text-admin-accent hover:underline"
            >
              View All
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            {/* TODO: replace with actual pending requests from API once connected */}
            <PendingRequestsTable
              requests={[
                { universityName: "University of Calgary", emailDomain: "@ucalgary.ca", requestedDate: "2/25/2026" },
                { universityName: "University of British Columbia", emailDomain: "@student.ubc.ca", requestedDate: "2/25/2026" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
                { universityName: "University Name", emailDomain: "Email Domain", requestedDate: "Requested Date" },
              ]}
            />
          </div>
        </div>
        </div>

        {/* Right column: Recent Platform Activity feed */}
        <div className="order-2 flex min-h-0 flex-col gap-4 lg:order-2">
        <h1 className="text-2xl font-bold text-gray-900">Recent Platform Activity</h1>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-gray-200">
          <div className="flex-1 overflow-y-auto p-4">
            {/* TODO: replace with actual activity feed data from API once connected */}
            <div className="flex flex-col gap-3">
              <ActivityFeedItem
                icon={<Check />}
                title="University Approved"
                universityName="University of Waterloo"
                timestamp="2 hours ago"
              />
              <ActivityFeedItem
                icon={<Bell />}
                title="New Request Submitted"
                universityName="University of Waterloo"
                timestamp="3 hours ago"
              />
              <ActivityFeedItem
                icon={<Check />}
                title="University Approved"
                universityName="University of Toronto"
                timestamp="4 hours ago"
              />
              <ActivityFeedItem
                icon={<X />}
                title="University Declined"
                universityName="University of Pokemon"
                timestamp="1 day ago"
              />
              <ActivityFeedItem
                icon={<Bell />}
                title="New Request Submitted"
                universityName="University of Toronto"
                timestamp="1 day ago"
              />
              <ActivityFeedItem
                icon={<BadgeMinus />}
                title="Domain Deactivated"
                universityName="Mount Royal University"
                timestamp="1 day ago"
              />
              <ActivityFeedItem
                icon={<Check />}
                title="University Approved"
                universityName="McGill University"
                timestamp="2 days ago"
              />
              <ActivityFeedItem
                icon={<Bell />}
                title="New Request Submitted"
                universityName="University of Pokemon"
                timestamp="2 days ago"
              />
            </div>
          </div>
          <div className="p-4">
            <Link
              to="/admin/activity"
              className="flex items-center justify-end gap-1 text-admin-accent hover:underline"
            >
              View All
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
