export default interface IProfilejourney {
    data : {userName : string , userImage : string , userID : string , userAbout : string , blogCount : number , reelCount : number }[];
    setProfileSelected: (userID: string | null) => void;
    profileSelected: string | null;
    disabledUserIds: string[];
    setDisabledUserIds: (userIDs: string[]) => void;
}