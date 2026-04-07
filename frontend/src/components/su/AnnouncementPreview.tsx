import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { type AnnouncementBuckets, type AnnouncementItem } from "@/types/su";
import * as Portal from "@radix-ui/react-portal";
import { ExternalLink, Megaphone, Pencil, Trash2, X } from "lucide-react";
import { useState } from "react";

interface AnnouncementPreviewProps {
	announcements: AnnouncementBuckets;
	onCreateAnnouncement: () => void;
	onEditAnnouncement: (announcement: AnnouncementItem) => void;
	onDeleteAnnouncement: (announcement: AnnouncementItem) => void;
}

const formatAnnouncementDate = (dateTime: string) => {
	const d = new Date(dateTime);
	const hasTime = dateTime.includes("T") && !dateTime.endsWith("T00:00") && !dateTime.endsWith("T00:00:00");
	const datePart = d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
	if (!hasTime) return datePart;
	const timePart = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
	return `${datePart} at ${timePart}`;
};

const AnnouncementList = ({
	title,
	items,
	onEdit,
	onView,
	onDelete,
	headerAction,
}: {
	title: string;
	items: AnnouncementItem[];
	onEdit: (announcement: AnnouncementItem) => void;
	onView?: (announcement: AnnouncementItem) => void;
	onDelete?: (announcement: AnnouncementItem) => void;
	headerAction?: React.ReactNode;
}) => (
	<div className="space-y-3">
		<div className="flex items-center justify-between">
			<h3 className="text-2xl font-semibold text-university-accent">{title}</h3>
			{headerAction}
		</div>
		{items.length === 0 ? (
			<div className="rounded-md border border-dashed border-university-accent/30 p-4 text-sm text-gray-500">
				No announcements in this section.
			</div>
		) : (
			items.map((announcement) => {
				const isPublished = announcement.status === "published";
				const handleClick = isPublished ? (onView ? () => onView(announcement) : undefined) : () => onEdit(announcement);
				const isClickable = isPublished ? !!onView : true;
				return (
					<div
						key={announcement.id}
						className={`rounded-lg border border-university-accent/35 bg-white px-4 py-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between ${
							isClickable
								? "cursor-pointer hover:bg-university-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/40"
								: "cursor-default"
						} ${isPublished ? "opacity-70" : ""}`}
						onClick={handleClick}
						onKeyDown={
							isClickable
								? (event) => {
										if (event.key === "Enter" || event.key === " ") {
											event.preventDefault();
											handleClick?.();
										}
									}
								: undefined
						}
						role={isClickable ? "button" : undefined}
						tabIndex={isClickable ? 0 : undefined}
					>
						<div>
							<p className="text-xl font-semibold text-gray-900">{announcement.title}</p>
							<p className="text-sm italic text-gray-500">
								{announcement.status} · {formatAnnouncementDate(announcement.announceAt)}
							</p>
							{announcement.links && announcement.links.length > 0 && (
								<div className="mt-1 space-y-0.5">
									{announcement.links.map((link, i) => (
										<a
											key={i}
											href={link}
											target="_blank"
											rel="noopener noreferrer"
											className="flex items-center gap-1.5 text-xs text-university-accent hover:underline truncate"
											onClick={(e) => e.stopPropagation()}
										>
											<ExternalLink className="h-3 w-3 flex-shrink-0" />
											{link}
										</a>
									))}
								</div>
							)}
						</div>
						{!isPublished && (
							<div className="flex shrink-0 gap-2">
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
								{onDelete && (
									<Button
										type="button"
										variant="outline"
										size="sm"
										className="border-red-400 text-red-500 hover:bg-red-50 hover:text-red-600"
										onClick={(event) => {
											event.stopPropagation();
											onDelete(announcement);
										}}
									>
										<Trash2 className="h-4 w-4" />
									</Button>
								)}
							</div>
						)}
					</div>
				);
			})
		)}
	</div>
);

export default function AnnouncementPreview({
	announcements,
	onCreateAnnouncement,
	onEditAnnouncement,
	onDeleteAnnouncement,
}: AnnouncementPreviewProps) {
	const [pendingDelete, setPendingDelete] = useState<AnnouncementItem | null>(null);
	const [viewingAnnouncement, setViewingAnnouncement] = useState<AnnouncementItem | null>(null);

	return (
		<>
			<div className="space-y-8">
				<AnnouncementList
					title="Drafts"
					items={announcements.drafts}
					onEdit={onEditAnnouncement}
					onDelete={setPendingDelete}
					headerAction={
						<Button
							type="button"
							variant="outline"
							size="lg"
							className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
							onClick={onCreateAnnouncement}
						>
							<Megaphone className="h-5 w-5" />
							Create Announcement
						</Button>
					}
				/>
				<AnnouncementList
					title="Upcoming"
					items={announcements.upcoming}
					onEdit={onEditAnnouncement}
					onDelete={setPendingDelete}
				/>
				<AnnouncementList
					title="Published"
					items={announcements.published}
					onEdit={onEditAnnouncement}
					onView={setViewingAnnouncement}
				/>
			</div>
			<ConfirmationModal
				open={pendingDelete !== null}
				title="Delete Announcement"
				message={<>Are you sure you want to delete <strong>"{pendingDelete?.title}"</strong>? This action cannot be undone.</>}
				confirmLabel="Delete"
				cancelLabel="Cancel"
				variant="danger"
				onConfirm={() => {
					if (pendingDelete) onDeleteAnnouncement(pendingDelete);
					setPendingDelete(null);
				}}
				onCancel={() => setPendingDelete(null)}
			/>
			{viewingAnnouncement && (
				<Portal.Root>
					<div
						className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4"
						onClick={() => setViewingAnnouncement(null)}
					>
						<Card
							className="w-full max-w-xl border-university-accent/20"
							onClick={(e) => e.stopPropagation()}
						>
							<CardHeader>
								<div className="flex items-start justify-between gap-4">
									<div>
										<CardTitle className="text-xl text-university-accent">{viewingAnnouncement.title}</CardTitle>
										<p className="mt-1 text-sm italic text-gray-500">
											{viewingAnnouncement.status} · {formatAnnouncementDate(viewingAnnouncement.announceAt)}
										</p>
									</div>
									<button
										type="button"
										className="rounded-sm text-gray-400 hover:text-gray-600"
										onClick={() => setViewingAnnouncement(null)}
										aria-label="Close"
									>
										<X className="h-4 w-4" />
									</button>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								{viewingAnnouncement.description && (
									<p className="text-sm text-gray-700 whitespace-pre-wrap">{viewingAnnouncement.description}</p>
								)}
								{viewingAnnouncement.links && viewingAnnouncement.links.length > 0 && (
									<div className="space-y-1">
										{viewingAnnouncement.links.map((link, i) => (
											<a
												key={i}
												href={link}
												target="_blank"
												rel="noopener noreferrer"
												className="flex items-center gap-1.5 text-xs text-university-accent hover:underline truncate"
											>
												<ExternalLink className="h-3 w-3 flex-shrink-0" />
												{link}
											</a>
										))}
									</div>
								)}
							</CardContent>
						</Card>
					</div>
				</Portal.Root>
			)}
		</>
	);
}
