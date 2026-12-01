import React, { useEffect, useState, useRef } from "react";
import useBlogGlobeFeed from "../../../../CustomHooks/useBlogGlobeFeed";
import type IPlacesDashboard from "./IPlacesDashboard";
import { IoCloseCircleOutline } from "react-icons/io5";
import ProfileList from "./ProfileList/ProfileList";
import Profilejourney from "./Profilejourney/Profilejourney";
import UserContentStack from "./UserContentStack/UserContentStack";
import type IGlobeUserProfile from "../../../../Interface/DataInterface/IGlobeUserProfile";
import { PiShareNetworkBold } from "react-icons/pi";
import { useSelector } from "react-redux";
import useNotification from "../../../../customHookWithUI/useNotification";
import { motion, useReducedMotion } from "framer-motion";

const Loading: React.FC = () => {
    return (
        <p className="animate-pulse text-[#e8eddf]">
            Please wait we are preparing your dashboard...
        </p>
    );
};

const PlacesDashboard: React.FC<IPlacesDashboard> = ({ selectedPlace, removePlace, isLoading, data , disabledReelIds : initialDisabledReelIds, disabledBlogIds : initialDisabledBlogIds, disabledUserIds : initialDisabledUserIds }) => {
    const [profileSelected, setProfileSelected] = useState<string | null>(null);
    const journeyDivRef = useRef<HTMLElement | null>(null);
    const [stackData , setStackData] = useState<(IGlobeUserProfile | null)[]>([]);
    const [disabledReelIds, setDisabledReelIds] = useState<string[]>(initialDisabledReelIds);
    const [disabledBlogIds, setDisabledBlogIds] = useState<string[]>(initialDisabledBlogIds);
    const [disabledUserIds, setDisabledUserIds] = useState<string[]>(initialDisabledUserIds);
    const {saveGlobeFeed} = useBlogGlobeFeed();
    const {userID} = useSelector((state: any) => state.userDetails);
    const shouldReduceMotion = useReducedMotion();
    const [notifyMessage, setNotifyMessage] = useState<string>("");
    const [notifyOpen, setNotifyOpen] = useState<boolean>(false);
    const [notifyType, setNotifyType] = useState<"success" | "error" | "info">("info");
    const notify  = useNotification(notifyType, notifyMessage, notifyOpen,3000,"top-left");

    useEffect(() => {
        const selectedProfile = data.find((user) => user.userId === profileSelected);
        if (selectedProfile && !disabledUserIds.includes(selectedProfile.userId)) {
            return;
        }

        const nextProfile = data.find((user) => !disabledUserIds.includes(user.userId));
        setProfileSelected(nextProfile?.userId ?? null);
        setStackData(nextProfile ? [nextProfile] : []);
    }, [data, profileSelected, disabledUserIds]);


    const selectProfile = (userId: string | null) => {
        setProfileSelected(userId);
        const selectedProfile = data.find((user) => user.userId === userId);
        setStackData(selectedProfile ? [selectedProfile] : []);
    };

    const saveFeed = async () => {
        const res = await saveGlobeFeed(userID, JSON.stringify({
            data,
            disabledReelIds,
            disabledBlogIds,
            disabledUserIds,
            selectedPlace
        }));
        if(!res.success){
            setNotifyMessage("Failed to save globe feed");
            setNotifyOpen(true);
            setNotifyType("error");
        }
        else{
            setNotifyMessage("Globe feed saved successfully");
            setNotifyOpen(true);
            setNotifyType("success");
            const url = "http://localhost:5173/#/globefeed/"+res.data;
            // Copy the url
            navigator.clipboard.writeText(url);
        }
    };

    

    return (
        <motion.section
            className="p-4"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
        >
            {notify}
            <section className="w-full my-4 flex justify-start items-center">
                <h1 className="text-2xl font-bold text-[#e9ecef]">
                    Places Dashboard
                </h1>
                <section className="ml-2 flex">
                    {selectedPlace.map((place: string) => (
                        <p className="bg-[#353535] shadow-xs shadow-[#5c677d] text-[#ffffff] text-sm font-semibold mx-2 p-3 text-center rounded-lg relative">
                            <span className="absolute -top-1 -right-1 text-[#463f3a] rounded-full cursor-pointer hover:text-[#ff0000] bg-[#fffcf2]">
                                <IoCloseCircleOutline className="" onClick={() => removePlace(place)} />
                            </span>
                            {place.split(",")[0]}
                        </p>
                    ))}
                </section>
            </section>
            <section className="w-full">
                {/* Header */}
                <section className="flex justify-between h-[70px]">
                    <section className="w-sm rounded-t-2xl rounded-t-2xl bg-[#242423]">
                        {profileSelected && <p className="text-sm text-[#bcb8b1] p-3 text-lg">Selected Profile: <span className="font-bold" >
                            {data[data.findIndex(user => user.userId === profileSelected)]?.userName}
                            </span>
                        </p>}
                    </section>
                    <section className="min-w-0 w-1/2 bg-[#04080f]">
                        <ProfileList profileData={data.map(user => ({
                            userName: user.userName,
                            userImage: user.userImage,
                            userID: user.userId,
                            userAbout: user.userAbout
                        }))} profileSelected={profileSelected} disabledUserIds={disabledUserIds} handleProfileSelect={selectProfile} />
                    </section>
                    <section className="w-sm rounded-t-2xl rounded-t-2xl bg-[#242423] p-4 flex justify-end">
                        <button onClick={saveFeed} className="flex cursor-pointer hover:-translate-y-1 hover:scale-105 items-center w-12 h-12 justify-center text-lg bg-[#333533] p-2 shadow-xs rounded-full shadow-black/40">
                            <PiShareNetworkBold />
                        </button>
                    </section>
                </section>
                {/* Body */}
                <section className="min-h-[600px] bg-[#242423]">
                    {isLoading ? (
                        <section className="flex min-h-[600px] items-center justify-center">
                            <Loading />
                        </section>
                    ) : (
                        <section className="p-4">
                            <section ref={journeyDivRef} className="relative z-0 flex w-full overflow-x-auto">
                                <Profilejourney data={data.map(user => ({
                                    userName: user.userName,
                                    userImage: user.userImage,
                                    userID: user.userId,
                                    userAbout: user.userAbout,
                                    blogCount: user.blogIds.length,
                                    reelCount: user.reelIds.length
                                }))} setProfileSelected={selectProfile} profileSelected={profileSelected} disabledUserIds={disabledUserIds} setDisabledUserIds={setDisabledUserIds} />
                            </section>
                            <UserContentStack data={stackData} placeName={selectedPlace[0]?.split(",")[0].trim() ?? ""} disabledReelIds={disabledReelIds} disabledBlogIds={disabledBlogIds} setDisabledReelIds={setDisabledReelIds} setDisabledBlogIds={setDisabledBlogIds} />
                        </section>
                    )}
                </section>
            </section>
        </motion.section>
    );
};

export default PlacesDashboard;