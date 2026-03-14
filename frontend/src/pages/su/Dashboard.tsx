import { useState } from "react";
import AnnouncementPreview from "@/components/su/AnnouncementPreview";
import ClubApprovalCards from "@/components/su/ClubApprovalCards";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

type DashboardTab = "club-approvals" | "announcements";

interface StatCardProps {
	label: string;
	// TODO: replace value with real data from backend once API is integrated
	value: number;
}

function StatCard({ label, value }: StatCardProps) {
	return (
		<Card className="border-university-accent/15">
			<CardHeader>
				<CardTitle className="text-sm font-medium text-gray-500">{label}</CardTitle>
			</CardHeader>
			<CardContent>
				<p className="text-4xl font-bold text-university-accent">{value}</p>
			</CardContent>
		</Card>
	);
}

export default function Dashboard() {
	const [activeTab, setActiveTab] = useState<DashboardTab>("club-approvals");

	return (
		<div className="p-4 space-y-6">
			<div>
				<h1 className="text-3xl font-bold text-university-accent">Student Union Dashboard</h1>
				<p className="mt-2 text-gray-600">Manage announcements, club approvals, and campus-wide activity from one place.</p>
			</div>

			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{/* TODO: replace mock values with fetched data from /api/su/stats */}
				<StatCard label="Pending Club Approvals" value={12} />
				<StatCard label="Scheduled Announcements" value={4} />
				<StatCard label="Flagged Events" value={2} />
			</div>

			<Card className="border-university-accent/15">
				<CardHeader className="space-y-4">
					<CardTitle className="text-xl text-university-accent">Management</CardTitle>
					<div className="flex gap-2">
						<Button
							type="button"
							variant="outline"
							className={`border-university-accent ${
								activeTab === "club-approvals"
									? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
									: "bg-white text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
							}`}
							onClick={() => setActiveTab("club-approvals")}
						>
							Club Approvals
						</Button>
						<Button
							type="button"
							variant="outline"
							className={`border-university-accent ${
								activeTab === "announcements"
									? "bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
									: "bg-white text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
							}`}
							onClick={() => setActiveTab("announcements")}
						>
							Announcements
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					{activeTab === "club-approvals" ? (
						<ClubApprovalCards />
					) : (
						<AnnouncementPreview />
					)}
				</CardContent>
			</Card>
		</div>
	);
}
