import APIService from "../Services/APIService";
import type IBlogUniquePlace from "../Interface/DataInterface/IBlogUniquePlace";

const useBlogGlobeFeed = () => {
    const apiServiceInstance = new APIService();
    const getUniquePlaces = async () => {
        const apiServiceInstance = new APIService();
        const res = await apiServiceInstance.getRequest<IBlogUniquePlace[]>("/blog-globe-feed/unique-places");
        if (!res.success || !res.data) return null;

        return res.data;
    }

    const fetchUserProfileAccordingToCoordinates = async (coordinates: {latitude: number, longitude: number}[] , userId : string | number)  => {
        const res = await apiServiceInstance.postRequest<{success: boolean, data?: IBlogUniquePlace[] | null}>("/blog-globe-feed/user-profile", { coordinates, userId });
        if (!res.success || !res.data) return { success: false };

        return { success: true, data: res.data };
    }

    const saveGlobeFeed = async (userId : string , config : string) => {
        const res = await apiServiceInstance.postRequest<{success: boolean , data?: string}>("/blog-globe-feed/save-globe-personalization", { userId, config });
        if (!res.success) return { success: false };

        return { success: true , data : res.data };
    }

    const getGlobeFeedById = async (feedId: string) => {
        const res = await apiServiceInstance.postRequest<{success: boolean, data?: IBlogUniquePlace[] | null}>(`/blog-globe-feed/fetch-globe-personalization`,{
            linkId: feedId
        });
        if (!res.success || !res.data) return { success: false };

        return { success: true, data: res.data };
    }

    return { getUniquePlaces, fetchUserProfileAccordingToCoordinates, saveGlobeFeed, getGlobeFeedById };
};

export default useBlogGlobeFeed;