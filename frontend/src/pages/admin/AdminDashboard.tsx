import StatCard from "@/components/admin/StatCard";
import { GraduationCap, Hourglass } from "lucide-react";

export default function AdminDashboard() {
  return (
    <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-[1fr_1fr]">
      {/* Left column: stat cards + pending requests table */}
      <div className="flex flex-col gap-6">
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
        <div>{/* TODO: Pending University Requests table */}</div>
      </div>

      {/* Right column: Recent Platform Activity feed */}
      <div>{/* TODO: Recent Platform Activity feed */}</div>
    </div>
  );
}
