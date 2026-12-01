import React, { useEffect, useState } from "react";
import useBlogGlobeFeed from "../../../CustomHooks/useBlogGlobeFeed";
import type IGlobleFeed from './IGlobleFeed';
import type IBlogUniquePlace from "../../../Interface/DataInterface/IBlogUniquePlace";
import Globe from "../../Common/Globe/Globe";
import PlacesDashboard from "./PlacesDashboard/PlacesDashboard";
import { useSelector } from "react-redux";
import type IGlobeUserProfile from "../../../Interface/DataInterface/IGlobeUserProfile";
import { useParams } from "react-router-dom";

const GlobleFeed: React.FC<IGlobleFeed> = () => {
    const { getUniquePlaces , fetchUserProfileAccordingToCoordinates,getGlobeFeedById } = useBlogGlobeFeed();
    const [places, setPlaces] = useState<IBlogUniquePlace[]>([]);
    const {userID} = useSelector((state: any) => state.userDetails);
    const [selectedPlace, setSelectedPlace] = useState<IBlogUniquePlace[] | null>(null);
    const [placesDashboardData , setPlacesDashboardData] = useState<IGlobeUserProfile[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
     const {feedId} = useParams();
     const [disabledReelIds, setDisabledReelIds] = useState<string[]>([]);
     const [disabledBlogIds, setDisabledBlogIds] = useState<string[]>([]);
     const [disabledUserIds, setDisabledUserIds] = useState<string[]>([]);

    const handleSelectPlace = (place: IBlogUniquePlace[]) => {
        setSelectedPlace((prev: IBlogUniquePlace[] | null) => {
            if (prev && prev.find(p => p.placeName === place[0].placeName)) {
                return prev.filter(p => p.placeName !== place[0].placeName);
            }
            return [...(prev || []), ...place];
        });
    };
    const removePlace = (place:string) => {
        setSelectedPlace((prev: IBlogUniquePlace[] | null) => {
            if (!prev) return null;
            prev = prev.filter(p => p.placeName !== place);
            if(prev.length === 0) {
                return null;
            }
            return prev;
        });
    };

    useEffect(() => {
        const fetchUniquePlaces = async () => {
            const data: any = await getUniquePlaces();
            if (data) setPlaces(data);
        };
        fetchUniquePlaces();
    }, []);

    useEffect(() => {
        const timeOutId = setTimeout(async () => {
            if (selectedPlace && selectedPlace.length > 0) {
                fetchUserProfileAccordingToCoordinates(selectedPlace.map(p => ({ latitude: p.latitude, longitude: p.longitude })), userID).then((res : any) => {
                    if (res.data) setPlacesDashboardData(res.data);
                    setIsLoading(false);
                });
            }
        },1000);

        return () => clearTimeout(timeOutId);
    },[selectedPlace])

    console.log(selectedPlace);
    useEffect(() => {
        console.log("Feed ID: ", feedId);
        if (feedId) {
            getGlobeFeedById(feedId).then(res => {
                if (res.success && res.data) {
                    // setStackData(res.data);
                    console.log("Response   ",res);
                    const resData = JSON.parse(res.data as any);
                    console.log("Parsed Response Data: ", resData);
                    if (resData.selectedPlace) {
                        setSelectedPlace(resData.selectedPlace.map((p: any) => ({
                            placeName: p,
                        })));
                        setDisabledReelIds(resData.disabledReelIds || []);
                        setDisabledBlogIds(resData.disabledBlogIds || []);
                        setDisabledUserIds(resData.disabledUserIds || []);
                        setPlacesDashboardData(resData.data);
                    }
                }
            });
        }
    }, [feedId]);
    console.log("Feed ID: ", feedId);

    return (
        <main>
            <section className={`${selectedPlace ? "flex justify-end" : ""}`}>
                <section className={`${selectedPlace ? "w-[100px]" : "w-full"}`}>
                    <Globe places={places} type="place" selectedPlace={selectedPlace} onSelectPlace={handleSelectPlace} />
                </section>
            </section>
            {selectedPlace && (
                   <PlacesDashboard disabledReelIds={disabledReelIds} disabledBlogIds={disabledBlogIds} disabledUserIds={disabledUserIds} data={placesDashboardData || []} isLoading={isLoading} removePlace={removePlace} selectedPlace={selectedPlace.map(p => p.placeName)} /> 
            )}
        </main>
    );
};

export default GlobleFeed;
