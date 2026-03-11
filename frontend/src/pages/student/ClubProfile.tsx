import { useParams } from "react-router-dom";

// TODO: fetch club data using GET /api/clubs/${clubId} once API is connected
// TODO: display club name, description, status from ClubResponseDto
// TODO: handle loading and error states

function ClubProfile() {
    const { clubId } = useParams<{ clubId: string }>();

    return <div>Club Profile Page</div>;
}

export default ClubProfile;
