import React, { useEffect, useState, createContext } from "react";
import type IItineraryChat from "./IItineraryChat";
import useItineraryAction from "../../../CustomHooks/useItineraryAction";
import { useSelector } from "react-redux";
import type { IItineraryDetails , IItineraryDestination } from "../../../Interface/DataInterface/IItineraryData";
import ItineraryAIMessageBox from "./ItineraryAIMessageBox/ItineraryAIMessageBox";
import ItineraryUserMessageBox from "./ItineraryUserMessageBox/ItineraryUserMessageBox";
import useItinerarySocketAction from "../../../CustomHooks/useItinerarySocketAction";

export interface ItineraryChatContentex {
    itineraryDetails: IItineraryDetails[];
    isLoading: boolean;
    sendMessageToAgent: (message: string , userId : string) => void;
    isSelectedItinerary: boolean;
    itineraryMessages: {
        userMessage: string;
        agentMessage: IItineraryDestination | null
    }[];
    setIsSelectedItineraryHandler : (id: number) => void;
    genrateItineraryInvitationLink: (itineraryId: string , userName: string) => Promise<string>;
    itineraryId: number | null;
    liveUserData: { userName: string; userEmail: string }[];        
}

const itineraryChatContentex = createContext<ItineraryChatContentex | null>(null);

export const useItineraryChatContext = () => {
    const context = React.useContext(itineraryChatContentex);
    if (!context) {
        throw new Error("useItineraryChatContext must be used within an ItineraryChatContentex provider");
    }
    return context;
}

const ItineraryChat: React.FC<IItineraryChat> = () => {
    const { fetchItineraryForUser , genrateItineraryInvitationLink } = useItineraryAction();
    const { sendMessageToAgent , isLoading , itineraryMessages , isSelectedItinerary , setIsSelectedItineraryHandler,itineraryId , liveUserData } = useItinerarySocketAction();
    const { userID } = useSelector((state: any) => state.userDetails);
    const [itineraryDetails, setItineraryDetails] = useState<IItineraryDetails[]>([]);

    useEffect(() => {
        if (!userID) return;
        fetchItineraryForUser(userID).then(res => {
            setItineraryDetails((res.success && res.data && res.data.length) ? res.data : []);
        });
    }, [userID]);

    return (
        <itineraryChatContentex.Provider value={{ itineraryDetails, isLoading, sendMessageToAgent,  isSelectedItinerary, itineraryMessages , setIsSelectedItineraryHandler , genrateItineraryInvitationLink , itineraryId , liveUserData }}>
            <main className="relative h-screen">
                <ItineraryAIMessageBox />
                <ItineraryUserMessageBox />
            </main>
        </itineraryChatContentex.Provider>
    )
};

export default ItineraryChat;