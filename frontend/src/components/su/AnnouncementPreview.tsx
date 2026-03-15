import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type AnnouncementBuckets, type AnnouncementItem } from "@/types/su";
import { Megaphone, Pencil } from "lucide-react";

interface AnnouncementPreviewProps {
	announcements: AnnouncementBuckets;
	onCreateAnnouncement: () => void;
	onEditAnnouncement: (announcement: AnnouncementItem) => void;
}

const formatAnnouncementDate = (dateTime: string) =>
	new Date(dateTime).toLocaleDateString(undefined, {
		month: "short",
		day: "numeric",
		year: "numeric",
	});

const AnnouncementList = ({
	title,
	items,
	onEdit,
}: {
	title: string;
	items: AnnouncementItem[];
	onEdit: (announcement: AnnouncementItem) => void;
}) => (
	<div className="space-y-3">
		<h3 className="text-2xl font-semibold text-university-accent">{title}</h3>
		{items.length === 0 ? (
			<div className="rounded-md border border-dashed border-university-accent/30 p-4 text-sm text-gray-500">
				No announcements in this section.
			</div>
		) : (
			items.map((announcement) => (
				<div
					key={announcement.id}
					className="rounded-lg border border-university-accent/35 bg-white px-4 py-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between cursor-pointer hover:bg-university-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/40"
					onClick={() => onEdit(announcement)}
					onKeyDown={(event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onEdit(announcement);
						}
					}}
					role="button"
					tabIndex={0}
				>
					<div>
						<p className="text-xl font-semibold text-gray-900">{announcement.title}</p>
						<p className="text-sm italic text-gray-500">
							{announcement.status} - {formatAnnouncementDate(announcement.announceAt)}
						</p>
					</div>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
						onClick={(event) => {
							event.stopPropagation();
							onEdit(announcement);
						}}
					>
						<Pencil className="h-4 w-4" />
					</Button>
				</div>
			))
		)}
	</div>
);

export default function AnnouncementPreview({
	announcements,
	onCreateAnnouncement,
	onEditAnnouncement,
}: AnnouncementPreviewProps) {
	return (
		<div className="space-y-4">
			<Card className="border-university-accent/15">
				<CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<CardTitle className="text-lg text-university-accent">Announcements</CardTitle>
					<Button
						type="button"
						variant="outline"
						className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
						onClick={onCreateAnnouncement}
					>
						<Megaphone className="h-4 w-4" />
						Create Announcement
					</Button>
				</CardHeader>
				<CardContent className="space-y-8">
					<AnnouncementList
						title="Current Announcements"
						items={announcements.current}
						onEdit={onEditAnnouncement}
					/>
					<AnnouncementList
						title="Past Announcements"
						items={announcements.past}
						onEdit={onEditAnnouncement}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
