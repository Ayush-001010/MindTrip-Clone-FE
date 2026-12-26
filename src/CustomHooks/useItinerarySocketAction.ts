import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import type { IItineraryDestination } from "../Interface/DataInterface/IItineraryData";
import APIService from "../Services/APIService";
const SERVER_URL = "http://localhost:3000/itinerary";
const socket = io(SERVER_URL, { autoConnect: false });

const useItinerarySocketAction = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [isSelectedItinerary, setIsSelectedItinerary] = useState(false);
    const [itineraryId, setItineraryId] = useState<number | null>(null);
    const [itineraryMessages , setItineraryMessages] = useState<{
        userMessage: string;
        agentMessage: IItineraryDestination | null
    }[]>([]);
    const [liveUserData, setLiveUserData] = useState<{ userName: string; userEmail: string }[]>([]);
    const itineraryIdRef = useRef<number | null>(null);
    const pendingInteractionRef = useRef<{ message: string; userId: string } | null>(null);
    const {userID} = useSelector((state: any) => state.userDetails);
    const apiIntance = new APIService();

    const sendMessageToAgent = (message: string , userId : string) => {
        setIsLoading(true);
        const interaction = {
            userMessage: message,
            itineraryId: itineraryIdRef.current?.toString(),
            userId
        };
        if (socket.connected) {
            socket.emit("room:itineraryInteraction", interaction);
        } else {
            pendingInteractionRef.current = { message, userId };
            socket.connect();
        }
        setItineraryMessages(prev => [...prev, { userMessage: message, agentMessage: null }]);
    };

    const sendUserQuestionToAgent = (message: string, userId: string) => {
        
    };

    const setIsSelectedItineraryHandler = async (id: number) => {
        setIsLoading(true);
        itineraryIdRef.current = id;
        setItineraryId(id);
        setIsSelectedItinerary(true);
        if (!socket.connected) socket.connect();
        socket.emit("room:join", { itineraryId: id, userId: userID });
        const response = await apiIntance.getRequest<any>(`itinerary/chat?itineraryId=${id}`);
        console.log(response);
        setItineraryMessages(_ => {
            return response.data.map((item: any) => ({
                userMessage: item.userMessage,
                agentMessage: JSON.parse(item.aiResponse)
            }));
        });
        setIsLoading(false);
    }

    useEffect(() => {
        if(!userID) return;
        const handleAgentResponse = (response: any) => {
            setIsLoading(false);
            console.log(response);
            const itineraryResponse = response.data;
            const itineraryId = response.itineraryId;
            itineraryIdRef.current = itineraryId ? Number(itineraryId) : null;
            setItineraryId(itineraryId);
            setIsSelectedItinerary(true);
            if(itineraryResponse.type === "destination") {
                setItineraryMessages(prev => [...prev, { userMessage: "", agentMessage: itineraryResponse.data }]);
            }
        };
        const handleRoomJoined = (data: any) => {
            console.log("Room joined:", data);
            setLiveUserData((prev) => [...prev, { userName: data.userId.name, userEmail: data.userId.email }]);
        };
        const handleConnect = () => {
            console.log("Itinerary socket connected");
            if (itineraryIdRef.current) {
                socket.emit("room:join", {
                    itineraryId: itineraryIdRef.current,
                    userId: userID
                });
            }
            if (pendingInteractionRef.current) {
                const pending = pendingInteractionRef.current;
                socket.emit("room:itineraryInteraction", {
                    userMessage: pending.message,
                    itineraryId: itineraryIdRef.current?.toString(),
                    userId: pending.userId
                });
                pendingInteractionRef.current = null;
            }
        };

        socket.on("agent:response", handleAgentResponse);
        socket.on("room:joined", handleRoomJoined);
        socket.on("connect", handleConnect);
        socket.connect();

        return () => {
            socket.emit("room:leave", {
                itineraryId: itineraryIdRef.current?.toString(),
                userId: userID
            });
            socket.off("agent:response", handleAgentResponse);
            socket.off("room:joined", handleRoomJoined);
            socket.off("connect", handleConnect);
            socket.disconnect();
        };
    }, [userID]);

    return { sendMessageToAgent, isLoading, itineraryMessages , itineraryId , isSelectedItinerary  , setIsSelectedItineraryHandler , liveUserData };
}

export default useItinerarySocketAction;