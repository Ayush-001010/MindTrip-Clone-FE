export default interface IProfileList {
    profileData : {userName : string , userImage : string , userID : string , userAbout : string }[];
    profileSelected: string | null;
    disabledUserIds: string[];
    handleProfileSelect: (userId: string) => void;
}