import { useParams } from "react-router-dom";

// TODO: fetch club data using GET /api/clubs/${clubId} once API is connected
// TODO: display club name, description, status from ClubResponseDto
// TODO: handle loading and error states

function ClubProfile() {
    const { clubId } = useParams<{ clubId: string }>();

    const bannerImage = null;
    const profileImage = null;
    const clubName = "Club Name";

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="w-full">
            {/* TODO: replace with actual club banner image from API response once connected */}
            <div
                className="w-full h-32 sm:h-36 md:h-40 bg-university-accent bg-cover bg-center rounded-t-lg"
                style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : undefined}
            />

            {/* TODO: replace with actual club profile picture from API response once connected */}
            <div className="relative">
                <div className="-mt-12 sm:-mt-16 md:-mt-20 ml-4 sm:ml-6 md:ml-20">
                    {profileImage ? (
                        <img
                            src={profileImage}
                            alt={clubName}
                            className="w-22 h-22 sm:w-22 sm:h-22 md:w-40 md:h-40 rounded-full border-4 border-white object-cover shadow-md"
                        />
                    ) : (
                        <div className="w-22 h-22 sm:w-22 sm:h-22 md:w-40 md:h-40 rounded-full border-4 border-white bg-university-accent flex items-center justify-center text-white text-lg sm:text-xl md:text-6xl font-semibold shadow-md">
                            {getInitials(clubName)}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ClubProfile;
