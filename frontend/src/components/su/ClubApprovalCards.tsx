import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export default function ClubApprovalCards() {
	return (
		<div className="space-y-4">
			<Card className="border-university-accent/15">
				<CardHeader>
					<CardTitle className="text-lg text-university-accent">Club Approvals</CardTitle>
					<CardDescription>
						Review new club applications and approve or deny submissions.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<p className="text-sm text-gray-600">
						No pending club approvals to display yet.
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
