export default interface IGlobeUserProfile {
    userId : string;
    type : "blog" | "reel" | "both";
    userImage : string;
    userName : string;
    isFriendOrNot : boolean;
    userAbout : string;
    reelIds:number[];
    blogIds:number[];
}