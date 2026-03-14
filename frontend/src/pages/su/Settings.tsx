import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function Settings() {
	return (
		<div className="p-4 space-y-6">
			<div>
				<h1 className="text-3xl font-bold text-university-accent">Student Union Settings</h1>
				<p className="mt-2 text-gray-600">Configure review preferences, communication defaults, and moderation rules.</p>
			</div>

			<Card className="max-w-3xl border-university-accent/15">
				<CardHeader>
					<CardTitle className="text-lg text-university-accent">Approval Workflow</CardTitle>
					<CardDescription>Set who is notified when a club or event requires student union review.</CardDescription>
				</CardHeader>
			</Card>
		</div>
	);
}
