import React , { useEffect, useState } from "react";
import type { IMapMarkerPoint } from "../../../../Common/Map/IMap";
import { useItineraryChatContext } from "../../ItineraryChat";
import type IItinerarySection from "./IItinerarySection";
import Map from "../../../../Common/Map/Map";
import ConversationBox from "./ConversationBox/ConversationBox";
import { RiRobot2Fill } from "react-icons/ri";
import { Tooltip } from "antd";
import ShareBox from "./ShareBox/ShareBox";
import LiveUserBox from "./LiveUserBox/LiveUserBox";
import { FaShareAlt } from "react-icons/fa";
import type { IItineraryPlaceDetails } from "../../../../../Interface/DataInterface/IItineraryData";
import PlaceBox from "./PlaceBox/PlaceBox";

const ItinerarySection: React.FC<IItinerarySection> = () => {
    const { itineraryMessages } = useItineraryChatContext();
    const [isConversationBoxOpen, setIsConversationBoxOpen] = useState(true);
    const [isShareBoxOpen, setIsShareBoxOpen] = useState(false);
    const [markerPoints, setMarkerPoints] = useState<IMapMarkerPoint[]>([]);
    const [selectedLongitude, setSelectedLongitude] = useState<number | null>(null);
    const [selectedLatitude, setSelectedLatitude] = useState<number | null>(null);
    const [selectedPlaceDetails, setSelectedPlaceDetails] = useState<IItineraryPlaceDetails | null>(null);

    useEffect(() => {
        const newMarkerPoints: IMapMarkerPoint[] = [];
        itineraryMessages.forEach(message => {
            if (message.agentMessage?.data) {
                message.agentMessage.data.forEach(dataPoint => {
                    newMarkerPoints.push({
                        longitude: dataPoint.longitude,
                        latitude: dataPoint.latitude,
                        markerType: "custom-marker1",
                        userDetails: dataPoint.userId,
                        markerDescription: dataPoint.placeName
                    });
                });
                if (message.agentMessage.data.length > 0) {
                    setSelectedLongitude(message.agentMessage.data[0].longitude);
                    setSelectedLatitude(message.agentMessage.data[0].latitude);
                }
            }
        });
        setMarkerPoints(newMarkerPoints);
    },[itineraryMessages]);

    const handleMarkerPointSelect = (point: IMapMarkerPoint) => {
        console.log("Marker point selected:", point);
        setSelectedLongitude(point.longitude);
        setSelectedLatitude(point.latitude);
        itineraryMessages.forEach(message => {
            if (message.agentMessage?.data) {
                const foundPlace = message.agentMessage.data.find(dataPoint => 
                    dataPoint.longitude === point.longitude && dataPoint.latitude === point.latitude
                );
                if (foundPlace) {
                    setSelectedPlaceDetails(foundPlace);
                }
            }
        });
        setIsConversationBoxOpen(false);
        setIsShareBoxOpen(false);
    };

    console.log(itineraryMessages);
    return (
        <section className="relative h-full w-full overflow-hidden">
            <Map
                latitude={selectedLatitude ?? 0}
                longitude={selectedLongitude ?? 0}
                markerPoints={markerPoints}
                onMarkerPointSelect={handleMarkerPointSelect}
            />
            <LiveUserBox />
            {selectedPlaceDetails && (
                <PlaceBox data={selectedPlaceDetails} />
            )}
            {!isConversationBoxOpen && (
                <Tooltip title="Open Conversation">
                    <button
                        onClick={() => { setIsConversationBoxOpen(true); setIsShareBoxOpen(false); }}
                        className="absolute top-4 left-4 cursor-pointer flex items-center gap-2 rounded-full bg-[#bde0fe] px-2 py-2 text-sm font-medium text-[#003049] shadow-lg shadow-black/30"
                    >
                        <RiRobot2Fill size={16} />
                    </button>
                </Tooltip>
            )}
            {!isShareBoxOpen && (
                <Tooltip title="Open Share Box">
                    <button
                        onClick={() => { setIsShareBoxOpen(true); setIsConversationBoxOpen(false); }}
                        className="absolute top-4 right-18 cursor-pointer flex items-center gap-2 rounded-full bg-[#bde0fe] px-2 py-2 text-sm font-medium text-[#003049] shadow-lg shadow-black/30"
                    >
                        <FaShareAlt size={16} />
                    </button>
                </Tooltip>
            )}
            {isShareBoxOpen && <ShareBox />}
            {isConversationBoxOpen && <ConversationBox />}
        </section>
    );
};

export default ItinerarySection;