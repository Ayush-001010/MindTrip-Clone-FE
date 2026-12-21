import React, { useState } from "react";
import { useItineraryChatContext } from "../ItineraryChat";
import type IItineraryUserMessageBox from "./IItineraryUserMessageBox";
import { useSelector } from "react-redux";

const ItineraryUserMessageBox: React.FC<IItineraryUserMessageBox> = () => {
    const { sendMessageToAgent } = useItineraryChatContext();
    const { userID } = useSelector((state: any) => state.userDetails);
    
    const [message, setMessage] = useState(""); 

    const handleSendMessage = () => {
        if (message.trim() === "") return;
        sendMessageToAgent(message, userID); 
        setMessage("");
    };

    return (
        <main className="absolute bottom-5 left-1/2 border border-[#adb5bd] w-lg h-30 transform -translate-x-1/2 rounded-2xl">
            <button onClick={handleSendMessage} className="absolute right-2 bottom-2 bg-[#ced4da] text-[#000] font-medium cursor-pointer text-xs hover:bg-[#f0f0f0] hover:font-bold p-2 rounded-lg">
                Send
            </button>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} className="w-full h-full p-2 focus:outline-none rounded-lg" placeholder="Type your message here..." />
        </main>
    );
};

export default ItineraryUserMessageBox;