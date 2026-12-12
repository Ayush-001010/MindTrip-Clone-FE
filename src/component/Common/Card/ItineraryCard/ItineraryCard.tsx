import React, { createContext, useContext, useEffect, useState } from "react";
import ItineraryHotel from "./ItineraryHotel/ItineraryHotel";
import type IItineraryCard from "./IItineraryCard";
import ItineraryTips from "./ItineraryTips/ItineraryTips";
import ItineraryActivity from "./ItineraryActivity/ItineraryActivity";
import type { IFinalItineraryDay } from "../../../../Interface/DataInterface/IFinalItineraryResponse";
import ItineraryTravel from "./ItineraryTravel/ItineraryTravel";

interface ItineraryCardProps extends React.FC<IItineraryCard & {children: React.ReactNode}> {
    ItineraryTips: typeof ItineraryTips;
    ItineraryActivity : typeof ItineraryActivity;
    ItineraryHotel : typeof ItineraryHotel;
    ItineraryTravel : typeof ItineraryTravel;
}

export interface IItineraryCardContext {
    mode: "edit" | "view";
    tips?: string[];
    days: IFinalItineraryDay[];
    setDays: React.Dispatch<React.SetStateAction<IFinalItineraryDay[]>>;
}

const ItineraryCardContext = createContext<IItineraryCardContext | null>(null);

export const useGetItineraryCardContext = () => {
    const context = useContext(ItineraryCardContext);
    if (!context) {
        throw new Error("ItineraryCardContext is not available");
    }
    return context;
}

const ItineraryCard: ItineraryCardProps = ({
    children,
    mode,
    tips,
    days
}) => {
    const [itineraryDays, setItineraryDays] =
        useState<IFinalItineraryDay[]>(days);

    useEffect(() => {
        setItineraryDays(days);
    }, [days]);

    return (
        <ItineraryCardContext.Provider
            value={{
                mode,
                tips,
                days: itineraryDays,
                setDays: setItineraryDays
            }}
        >
            <main>
                {children}
            </main>
        </ItineraryCardContext.Provider>
    );
};

ItineraryCard.ItineraryTips = ItineraryTips;
ItineraryCard.ItineraryActivity = ItineraryActivity;
ItineraryCard.ItineraryHotel = ItineraryHotel;
ItineraryCard.ItineraryTravel = ItineraryTravel;

export default ItineraryCard;