import React from "react";
import WelcomeSection from "./WelcomeSection/WelcomeSection";
import type IItineraryAIMessageBox from "./IItineraryAIMessageBox";
import { useItineraryChatContext } from "../ItineraryChat";
import LoaderSection from "./LoaderSection/LoaderSection";
import ItinerarySection from "./ItinerarySection/ItinerarySection";

const ItineraryAIMessageBox: React.FC<IItineraryAIMessageBox> = () => {
    const { isLoading , isSelectedItinerary } = useItineraryChatContext();

    return (
        <main className="relative h-full">
            {!isSelectedItinerary && <WelcomeSection />}
            {isSelectedItinerary && <ItinerarySection />}
            {isLoading && <LoaderSection/>}
        </main>
    );
};

export default ItineraryAIMessageBox;