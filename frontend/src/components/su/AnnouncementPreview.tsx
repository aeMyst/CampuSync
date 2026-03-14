import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export default function AnnouncementPreview() {
	return (
		<div className="space-y-4">
			<Card className="border-university-accent/15">
				<CardHeader>
					<CardTitle className="text-lg text-university-accent">Announcements</CardTitle>
					<CardDescription>
						Preview upcoming and published student union announcements.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<p className="text-sm text-gray-600">
						No announcements available yet.
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
