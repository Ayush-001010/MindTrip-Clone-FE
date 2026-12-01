import type IGlobeUserProfile from "../../../../Interface/DataInterface/IGlobeUserProfile";

export default interface IPlacesDashboard {
    selectedPlace : string[];
    removePlace: (place: string) => void;
    isLoading: boolean;
    data:IGlobeUserProfile[];
    disabledReelIds: string[];
    disabledBlogIds: string[];
    disabledUserIds: string[];
}