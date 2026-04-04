import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ClubPost, { type ClubPostData } from "@/components/common/club/ClubPost";
import { CreateClubPost } from "@/components/exec/CreateClubPost";
import { ExecutiveCardList } from "@/components/exec/ExecutiveCardList";
import ClubDashboard from "@/components/exec/ClubDashboard";
import { mockExecutives } from "@/components/exec/mockExecutives";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRole } from "@/context/RoleContext";
import { useClub } from "@/hooks/club/useClub";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { useUpdateClubLinks } from "@/hooks/club/useClubMutations";
import { Check, Link as LinkIcon, Pencil, Plus, Upload, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

function ClubProfile() {
    const { clubId } = useParams<{ clubId: string }>();

    const { data: club, isLoading, isError } = useClub(clubId);
    const { data: memberships } = useUserMemberships();

    const [isFollowing, setIsFollowing] = useState(false);
    const [activeTab, setActiveTab] = useState<"Dashboard" | "Events" | "Executives">("Executives");
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

    // Get role from shared context (set via TopNav role badge)
    const { isExecMode } = useRole();

    // Check that the current user is an exec or president of this specific club
    const isExecOfThisClub =
        memberships?.clubMemberships.some(
            (m) =>
                m.clubId === clubId &&
                (m.role === "CLUB_EXEC" || m.role === "CLUB_PRESIDENT"),
        ) ?? false;

    const showExecView = isExecMode && isExecOfThisClub;

    // When exec mode is confirmed (after memberships load), jump to the Dashboard tab
    useEffect(() => {
        if (showExecView) {
            setActiveTab("Dashboard");
        }
    }, [showExecView]);

    const tabs = showExecView
        ? (["Dashboard", "Events", "Executives"] as const)
        : (["Events", "Executives"] as const);

    const bannerImage = null;
    const profileImage = null;

    const todayLabel = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date());

    const staticEventPosts: ClubPostData[] = [
        {
            title: "Oshawott Meet and Greet",
            dateLabel: "Friday, March 1, 2024",
            timeLabel: "1:00PM - 3:00PM",
            locationLabel: "MacHall Ballroom",
            imageUrl: "https://placehold.co/1200x520/C8C9E8/1D1E2C?text=Event+Image",
            imageAlt: "Oshawott themed event poster",
            description: "Come join us for our meet and greet. There will be food, games, and lots of Oshawott-themed fun.",
            reactions: [],
            comments: [{ id: "comment-1", authorName: "Piplup", authorFallback: "PP", content: "So excited!!" }],
            postAgeLabel: "2 days ago",
            currentUserAvatarFallback: "ME",
        },
        {
            title: "Oshawott Drop-in",
            dateLabel: todayLabel,
            timeLabel: "12:00AM - 11:59PM",
            locationLabel: "MacHall Ballroom",
            imageUrl: "https://placehold.co/1200x520/C8C9E8/1D1E2C?text=Event+Image",
            imageAlt: "Oshawott themed event poster",
            description: "Come join us for our meet and greet. There will be food, games, and lots of Oshawott-themed fun.",
            reactions: [],
            comments: [],
            postAgeLabel: "Happening now",
            currentUserAvatarFallback: "ME",
        },
        {
            title: "Oshawott Finals Party",
            dateLabel: "Friday, December 19, 2027",
            timeLabel: "6:00PM - 9:00PM",
            locationLabel: "MacHall Ballroom",
            imageUrl: "https://placehold.co/1200x520/C8C9E8/1D1E2C?text=Event+Image",
            imageAlt: "Oshawott themed event poster",
            description: "Come join us for our meet and greet. There will be food, games, and lots of Oshawott-themed fun.",
            reactions: [],
            comments: [],
            postAgeLabel: "Starts next month",
            currentUserAvatarFallback: "ME",
        },
    ];
    const clubEventPostsById: Record<string, ClubPostData[]> = {
        "oshawott-lovers": staticEventPosts,
    };
    const clubEventPosts = clubEventPostsById[clubId ?? ""] ?? staticEventPosts;

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    // helper function to get the domain of a URL so that URLs are not too long
    const getDomain = (url: string | null | undefined) => {
        if (!url) return null;
        try {
            const parsed = new URL(url);
            const hostname = parsed.hostname.replace("www.", "");
            const firstSegment = parsed.pathname.split("/").filter(Boolean)[0];
            return firstSegment ? `${hostname}/${firstSegment}` : hostname;
        } catch {
            return url;
        }
    };

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Loading club...</div>;
    }

    if (isError || !club) {
        return <div className="p-8 text-center text-red-500">Failed to load club.</div>;
    }

    const clubName = club.name;
    const description = club.description;
    const externalUrl = club.externalUrl;
    const discordUrl = club.discordUrl;
    const instagramUrl = club.instagramUrl;

    return (
        <div className="w-full">
            <div
                className="h-32 md:h-40 bg-university-accent bg-cover bg-center rounded-t-lg"
                style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : undefined}
            />

            {/* Header Card */}
            <div className="bg-white border border-gray-200 rounded-b-lg shadow-md">
                {/* Profile Picture + Club Name + Follow Button Row */}
                <div className="flex items-center -mt-12 sm:-mt-14 md:-mt-16 px-4 sm:px-6 md:px-8">
                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt={clubName}
                            className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-full border-4 border-white object-cover shadow-md"
                        />
                    ) : (
                        <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-full border-4 border-white bg-university-accent flex items-center justify-center text-white text-2xl md:text-4xl font-semibold shadow-md">
                            {getInitials(clubName)}
                        </div>
                    )}

                    {/* Club Name + Follow Button + Edit Button */}
                    <div className="flex flex-1 items-center justify-between ml-4 md:ml-6 mt-14 md:mt-18">
                        <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                            {clubName}
                        </h1>
                        <div className="flex items-center gap-2">
                            {showExecView && (
                                <button
                                    onClick={() => setIsEditModalOpen(true)}
                                    className="p-2 rounded-full border-2 border-university-accent text-university-accent hover:bg-university-accent/10 transition-colors"
                                    aria-label="Edit club profile"
                                >
                                    <Pencil className="w-4 h-4" />
                                </button>
                            )}
                            <button
                                onClick={() => setIsFollowing(!isFollowing)}
                                className={`inline-flex items-center gap-1.5 px-4 md:px-6 py-1.5 md:py-2 rounded-full text-sm font-medium transition-colors ${
                                    isFollowing
                                        ? "bg-university-accent text-white hover:bg-university-accent/90"
                                        : "border-2 border-university-accent text-university-accent hover:bg-university-accent/10"
                                }`}
                            >
                                {isFollowing ? <Check className="w-4 h-4" /> : null}
                                {isFollowing ? "Following" : "Follow"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Club Info Section */}
                <div className="px-4 sm:px-6 md:px-8 pt-4">
                    {/* Description */}
                    {description && (
                        <p className="text-base text-gray-900 leading-relaxed">
                            {description}
                        </p>
                    )}

                    {/* Social Links */}
                    <div className="mt-7 flex flex-wrap items-center gap-6 md:gap-10 lg:gap-14 text-base text-gray-900">
                        <button
                            type="button"
                            onClick={() => setActiveTab("Executives")}
                            className="flex items-center gap-2 hover:text-university-accent transition-colors"
                            aria-label="View executives"
                        >
                            <Users className="w-4 h-4" />
                            <span>Members</span>
                        </button>
                        {externalUrl && (
                            <a
                                href={externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
                            >
                                <LinkIcon className="w-4 h-4" />
                                <span>{getDomain(externalUrl)}</span>
                            </a>
                        )}
                        {discordUrl && (
                            <a
                                href={discordUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
                            >
                                <LinkIcon className="w-4 h-4" />
                                <span>{getDomain(discordUrl)}</span>
                            </a>
                        )}
                        {instagramUrl && (
                            <a
                                href={instagramUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
                            >
                                <LinkIcon className="w-4 h-4" />
                                <span>{getDomain(instagramUrl)}</span>
                            </a>
                        )}
                    </div>
                </div>

                {/* TODO: render Events or Executives content below based on active tab */}
                {/* Tab Switcher */}
                <div className="flex gap-2 px-4 sm:px-6 md:px-8 pt-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-3 py-2 text-base rounded-t-md transition-colors hover:bg-university-accent/10 ${
                                activeTab === tab
                                    ? "text-university-accent border-b-3 border-university-accent"
                                    : "text-gray-500"
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === "Dashboard" ? (
                <div className="mt-6">
                    <ClubDashboard clubId={club.id} />
                </div>
            ) : null}

            {activeTab === "Events" ? (
                <div className="mt-6 space-y-4">
                    {showExecView ? (
                        <div className="flex justify-end">
                            <Button
                                type="button"
                                onClick={() => setIsCreatePostOpen(true)}
                                className="h-10 rounded-md border border-university-accent/50 bg-university-accent/10 px-4 text-sm text-university-accent hover:bg-university-accent/20"
                            >
                                <Plus className="mr-1 h-4 w-4" />
                                Create Post
                            </Button>
                        </div>
                    ) : null}
                    {/* TODO: replace with real posts from useClubPosts(clubId) once post feature is integrated */}
                    {clubEventPosts.map((post) => (
                        <ClubPost key={post.title} post={post} />
                    ))}
                </div>
            ) : null}

            {activeTab === "Executives" ? (
                <div className="mt-6">
                    <ExecutiveCardList executives={mockExecutives} isEditMode={showExecView} />
                </div>
            ) : null}

            {/* Edit Club Profile Modal */}
            <CreateClubPost
                open={isCreatePostOpen}
                onOpenChange={setIsCreatePostOpen}
                clubName={clubName}
                clubImageUrl={profileImage ?? undefined}
            />

            <EditClubModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                clubId={club.id}
                clubName={clubName}
                currentDescription={description ?? ""}
                currentDiscordUrl={discordUrl ?? ""}
                currentInstagramUrl={instagramUrl ?? ""}
                currentExternalUrl={externalUrl ?? ""}
                getInitials={getInitials}
            />
        </div>
    );
}

interface EditClubModalProps {
    isOpen: boolean;
    onClose: () => void;
    clubId: string;
    clubName: string;
    currentDescription: string;
    currentDiscordUrl: string;
    currentInstagramUrl: string;
    currentExternalUrl: string;
    getInitials: (name: string) => string;
}

function EditClubModal({
    isOpen,
    onClose,
    clubId,
    clubName,
    currentDescription,
    currentDiscordUrl,
    currentInstagramUrl,
    currentExternalUrl,
    getInitials,
}: EditClubModalProps) {
    const [editDescription, setEditDescription] = useState(currentDescription);
    const [editDiscordUrl, setEditDiscordUrl] = useState(currentDiscordUrl);
    const [editInstagramUrl, setEditInstagramUrl] = useState(currentInstagramUrl);
    const [editExternalUrl, setEditExternalUrl] = useState(currentExternalUrl);

    const updateLinks = useUpdateClubLinks(clubId);

    const profileInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);

    const uploadBtnClass =
        "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md border-2 border-university-accent text-university-accent text-sm font-medium hover:bg-university-accent/10 transition-colors";

    const handleSave = () => {
        updateLinks.mutate(
            {
                discordUrl: editDiscordUrl || undefined,
                instagramUrl: editInstagramUrl || undefined,
                externalUrl: editExternalUrl || undefined,
            },
            { onSuccess: onClose },
        );
    };

    const handleCancel = () => {
        setEditDescription(currentDescription);
        setEditDiscordUrl(currentDiscordUrl);
        setEditInstagramUrl(currentInstagramUrl);
        setEditExternalUrl(currentExternalUrl);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleCancel(); }}>
            <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit Club Profile</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 pt-2">
                    {/* Banner + Profile Picture */}
                    <div className="space-y-3">
                        <label className="text-sm font-bold text-gray-700">Banner & Profile Picture</label>
                        <div className="relative mb-8">
                            {/* Banner */}
                            <div
                                onClick={() => bannerInputRef.current?.click()}
                                className="h-24 rounded-lg bg-university-accent bg-cover bg-center cursor-pointer group overflow-hidden"
                            >
                                <div className="h-full flex flex-col items-center justify-center gap-1 bg-black/0 group-hover:bg-black/30 transition-colors">
                                    <Upload className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                        Change Banner
                                    </span>
                                </div>
                            </div>

                            {/* Profile Picture */}
                            <div
                                onClick={() => profileInputRef.current?.click()}
                                className="absolute -bottom-8 left-10 w-20 h-20 rounded-full border-4 border-white cursor-pointer group overflow-hidden"
                            >
                                <div className="w-full h-full bg-university-accent flex items-center justify-center text-white text-lg font-semibold">
                                    {getInitials(clubName)}
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 group-hover:bg-black/30 transition-colors">
                                    <Upload className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                        </div>

                        {/* Upload Buttons */}
                        <div className="flex justify-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => bannerInputRef.current?.click()}
                                className={uploadBtnClass}
                            >
                                <Upload className="w-4 h-4" />
                                Upload Banner
                            </button>
                            <button
                                type="button"
                                onClick={() => profileInputRef.current?.click()}
                                className={uploadBtnClass}
                            >
                                <Upload className="w-4 h-4" />
                                Upload Profile Picture
                            </button>
                        </div>

                        <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" />
                        <input ref={profileInputRef} type="file" accept="image/*" className="hidden" />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Description</label>
                        <Textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Describe your club..."
                            rows={4}
                            className="resize-none"
                        />
                    </div>

                    {/* Discord URL */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Discord URL</label>
                        <Input
                            value={editDiscordUrl}
                            onChange={(e) => setEditDiscordUrl(e.target.value)}
                            placeholder="https://discord.gg/..."
                            type="url"
                        />
                    </div>

                    {/* Instagram URL */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Instagram URL</label>
                        <Input
                            value={editInstagramUrl}
                            onChange={(e) => setEditInstagramUrl(e.target.value)}
                            placeholder="https://instagram.com/..."
                            type="url"
                        />
                    </div>

                    {/* External Link */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">External Link</label>
                        <Input
                            value={editExternalUrl}
                            onChange={(e) => setEditExternalUrl(e.target.value)}
                            placeholder="https://example.com"
                            type="url"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            className="px-4 py-2 rounded-md bg-university-accent text-white hover:bg-university-accent/90 transition-colors"
                        >
                            Save
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default ClubProfile;
