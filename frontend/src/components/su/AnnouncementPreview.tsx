import { Button } from "@/components/ui/button";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { type AnnouncementBuckets, type AnnouncementItem } from "@/types/su";
import { ExternalLink, Megaphone, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

interface AnnouncementPreviewProps {
	announcements: AnnouncementBuckets;
	onCreateAnnouncement: () => void;
	onEditAnnouncement: (announcement: AnnouncementItem) => void;
	onDeleteAnnouncement: (announcement: AnnouncementItem) => void;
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
	onDelete,
	headerAction,
}: {
	title: string;
	items: AnnouncementItem[];
	onEdit: (announcement: AnnouncementItem) => void;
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
				return (
					<div
						key={announcement.id}
						className={`rounded-lg border border-university-accent/35 bg-white px-4 py-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between ${
							isPublished
								? "opacity-70 cursor-default"
								: "cursor-pointer hover:bg-university-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/40"
						}`}
						onClick={isPublished ? undefined : () => onEdit(announcement)}
						onKeyDown={
							isPublished
								? undefined
								: (event) => {
										if (event.key === "Enter" || event.key === " ") {
											event.preventDefault();
											onEdit(announcement);
										}
									}
						}
						role={isPublished ? undefined : "button"}
						tabIndex={isPublished ? undefined : 0}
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
		</>
	);
}
