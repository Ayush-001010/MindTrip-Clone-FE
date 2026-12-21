import APIService from "../Services/APIService";
import { useCallback } from "react";
import type { IItineraryDetails } from "../Interface/DataInterface/IItineraryData";

const useItineraryAction = () => {
    const apiInstance = new APIService();

    const fetchItineraryForUser = async (userId: string) => {
        const res = await apiInstance.getRequest<IItineraryDetails[]>(`itinerary/user?userId=${userId}`);
        return res;
    }

    const genrateItineraryInvitationLink = async (itineraryId: string , userName: string) => {
        const res = await apiInstance.getRequest<string>(`itinerary/fetchItineraryInvitationLink?itineraryId=${itineraryId}&userName=${userName}`);
        return res.data || "";
    }

    const isValidInvitationLink = async (inviteId: string) => {
        const res = await apiInstance.getRequest<string>(`itinerary/isValidInvitationLink?invitationLink=${inviteId}`);
        return res;
    }

    const addMemberToItinerary = async (itineraryId: string, userId: string) => {
        const res = await apiInstance.getRequest<boolean>(`itinerary/addMemberToItinerary`, {
            itineraryId,
            userId
        });
        return res.data || false;
    }

    const fetchPlacePhotos = useCallback(async (placeName: string): Promise<string[]> => {
        const res = await new APIService().getRequest<string[]>("itinerary/fetchPlacePhotos", { placeName });
        if (!res.success) {
            throw new Error(res.error || "Could not load place photos.");
        }
        if (!Array.isArray(res.data) || res.data.some((photo) => typeof photo !== "string")) {
            throw new Error("The photo service returned an invalid response.");
        }
        return res.data.filter((photo) => photo.trim().length > 0);
    }, []);

    return { fetchItineraryForUser, genrateItineraryInvitationLink, isValidInvitationLink, addMemberToItinerary, fetchPlacePhotos };
};

export default useItineraryAction;