import type IGlobeUserProfile from "../../../../../Interface/DataInterface/IGlobeUserProfile";

export default interface IUserContentStack {
    data : (IGlobeUserProfile | null)[];
    placeName: string;
    disabledReelIds: string[];
    disabledBlogIds: string[];
    setDisabledReelIds: React.Dispatch<React.SetStateAction<string[]>>;
    setDisabledBlogIds: React.Dispatch<React.SetStateAction<string[]>>;
}