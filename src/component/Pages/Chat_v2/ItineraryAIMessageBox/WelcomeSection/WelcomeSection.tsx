import React from "react";
import type IWelcomeSection from "./IWelcomeSection";
import { BsRobot } from "react-icons/bs";
import { useItineraryChatContext } from "../../ItineraryChat";
import type { IItineraryDetails } from "../../../../../Interface/DataInterface/IItineraryData";

const WelcomeSection: React.FC<IWelcomeSection> = () => {
    const { itineraryDetails , setIsSelectedItineraryHandler } = useItineraryChatContext();

    return (
        <section className="flex justify-center items-center h-full ">
            {itineraryDetails.length === 0 && (
                <section className="flex flex-col items-center">
                    <BsRobot className="text-6xl text-[#f8f9fa] mb-4" />
                    <p className="text-center text-2xl text-[#f8f9fa]">
                        Tell me your destination, and I'll create a personalized itinerary just for you.
                    </p>
                </section>
            )}
            {itineraryDetails.length !== 0 && (
                <section className="flex flex-col items-center">
                    <BsRobot className="text-6xl text-[#f8f9fa] mb-4" />
                    {itineraryDetails.map((itinerary: IItineraryDetails) => (
                        <section key={itinerary.id} onClick={() => { setIsSelectedItineraryHandler(itinerary.id); }}>
                            {itinerary.id.toString()}
                        </section>
                    ))}
                </section>
            )}
        </section>
    );
};

export default WelcomeSection;