import APIService from "../Services/APIService";
import type IReelData from "../Interface/DataInterface/IReelData";
import { useCallback } from "react";

const useReelAction = () => {
    const fetchReel = useCallback(async (placeName : string , reelId?: string):  Promise<{ success: boolean, data?: IReelData[] }> => {
        const apiInstance = new APIService();
        const params = new URLSearchParams({ placeName });
        if (reelId) params.set("reelId", reelId);
        const response = await apiInstance.getRequest<IReelData[]>(`/reel/fetch?${params}`);
        return response;
    }, []);

    return { fetchReel };
};

export default useReelAction;