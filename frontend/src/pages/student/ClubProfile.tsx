import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Users, Mail, Link as LinkIcon, Pencil } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogClose,
} from "@/components/ui/dialog";
import { useRole } from "@/context/RoleContext";

// TODO: fetch club data using GET /api/clubs/${clubId} once API is connected
// TODO: display club name, description, status from ClubResponseDto
// TODO: handle loading and error states

function ClubProfile() {
    const { clubId } = useParams<{ clubId: string }>();
    const navigate = useNavigate();

    // TODO: replace follow state with actual API call once backend is connected
    const [isFollowing, setIsFollowing] = useState(false);
    const [activeTab, setActiveTab] = useState<"Dashboard" | "Events" | "Executives">("Events");
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Get role from shared context (set via TopNav role badge)
    const { isExecMode } = useRole();

    // TODO: replace with actual club membership check from AuthContext
    // check that user has "Club_Exec" role in memberships[clubId]
    const isExecOfThisClub = true;

    // TODO: revisit this logic if membership structure changes
    const showExecView = isExecMode && isExecOfThisClub;

    // TODO: pass filtered exec clubs to my-clubs page once auth is set up
    // If user tries to switch to Executive mode but isn't an exec of this club,
    // navigate them to /student/my-clubs
    const handleExecModeSwitch = () => {
        if (!isExecOfThisClub) {
            navigate("/student/my-clubs");
        }
    };

    const tabs = showExecView
        ? (["Dashboard", "Events", "Executives"] as const)
        : (["Events", "Executives"] as const);

    const bannerImage = null;
    const profileImage = null;
    const clubName = "Oshawott Lovers";

    // TODO: replace with description from API once connected
    const description =
        "the best pokemon ever. join us for more oshawott fun and meet other oshawott lovers. we love oshawott. we love oshawott. we love oshawott.";

    // TODO: replace with actual data from API once connected
    const memberCount = 999;
    // TODO: replace with actual data from API once connected
    const email = "oshawottclub@gmail.com";
    // TODO: replace with actual data from API once connected
    const externalLink = "https://linktr.ee/wicys.uofc?utm_source=ig&utm_medium=social&utm_content=link_in_bio";

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    // helper function to get the domain of a URL so that URLs are not too long
    const getDomain = (url: string) => {
        try {
            const parsed = new URL(url);
            const hostname = parsed.hostname.replace("www.", "");
            const firstSegment = parsed.pathname.split("/").filter(Boolean)[0];
            return firstSegment ? `${hostname}/${firstSegment}` : hostname;
        } catch {
            return url;
        }
    };

    return (
        <div className="w-full">
            {/* TODO: replace with actual club banner image from API response once connected */}
            <div
                className="h-32 md:h-40 bg-university-accent bg-cover bg-center rounded-t-lg"
                style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : undefined}
            />

            {/* Header Card */}
            <div className="bg-white border border-gray-200 rounded-b-lg shadow-md">
                {/* Profile Picture + Club Name + Follow Button Row */}
                <div className="flex items-center -mt-12 sm:-mt-14 md:-mt-16 px-4 sm:px-6 md:px-8">
                    {/* TODO: replace with actual club profile picture from API response once connected */}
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
                                className={`px-4 md:px-6 py-1.5 md:py-2 rounded-full text-sm font-medium transition-colors ${
                                    isFollowing
                                        ? "bg-university-accent text-white hover:bg-university-accent/90"
                                        : "border-2 border-university-accent text-university-accent hover:bg-university-accent/10"
                                }`}
                            >
                                {isFollowing ? "Following" : "Follow"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Club Info Section */}
                <div className="px-4 sm:px-6 md:px-8 pt-4">
                    {/* Description */}
                    <p className="text-base text-gray-900 leading-relaxed">
                        {description}
                    </p>

                    {/* Member Count + Social Links */}
                    <div className="mt-4 flex flex-wrap items-center gap-6 md:gap-10 lg:gap-14 text-base text-gray-900">
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <span className="font-bold">{memberCount}</span>
                            <span>Members</span>
                        </div>
                        <a
                            href={externalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
                        >
                            <LinkIcon className="w-4 h-4" />
                            <span>{getDomain(externalLink)}</span>
                        </a>
                        <a
                            href={`mailto:${email}`}
                            className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
                        >
                            <Mail className="w-4 h-4" />
                            <span>{email}</span>
                        </a>
                    </div>
                </div>

                {/* TODO: render Events or Executives content below based on active tab */}
                {/* Tab Switcher */}
                <div className="flex gap-2 px-4 sm:px-6 md:px-8 pt-12">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-3 py-2 text-md rounded-t-md transition-colors hover:bg-university-accent/10 ${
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

            {/* Edit Club Profile Modal */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Club Profile</DialogTitle>
                    </DialogHeader>
                    {/* TODO: add edit form fields in next commit (profile picture, banner, 
                        description, link, email) */}
                    <div className="flex justify-end pt-4">
                        <DialogClose asChild>
                            <button className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors">
                                Close
                            </button>
                        </DialogClose>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default ClubProfile;
