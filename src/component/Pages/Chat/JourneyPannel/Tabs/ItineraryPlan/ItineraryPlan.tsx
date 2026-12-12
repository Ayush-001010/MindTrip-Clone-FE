import React, { useState, useEffect } from "react";
import type IItineraryPlanInterface from "./IItineraryPlan";

import type { IItineraryPlan } from "../../../../../../Interface/DataInterface/IItineraryOptions";
import type { IMapMarkerPoint } from "../../../../../Common/Map/IMap";
import Header from "./Header/Header";
import ItineraryActivitiesBox from "./ItineraryActivitiesBox/ItineraryActivitiesBox";
import Map from "../../../../../Common/Map/Map";
import type { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
const ItineraryPlan: React.FC<IItineraryPlanInterface> = ({ plan }) => {
    console.log("ItineraryPlan component rendered");
    console.log("Plan received:", plan);
    const [itineraryPlanState, setItineraryPlanState] = useState<IItineraryPlan>(plan);
    const [placeCoordinates, setPlaceCoordinates] = useState<IMapMarkerPoint[]>([]);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [latitude, setLatitude] = useState<number | null>(null);
    const [defaultCoordinates, setDefaultCoordinates] = useState<{ longitude: number; latitude: number }>({ longitude: 0, latitude: 0 });

   
const genreateCoordinatesPlace = (planData: IItineraryPlan) => {
    const uniqueCoordinatesForPlaces: IMapMarkerPoint[] = [];
    let firstLongitude: number | null = null;
    let firstLatitude: number | null = null;

    if (!Array.isArray(planData?.itinerary)) {
        console.error("Invalid itinerary data:", planData);
        return;
    }

    planData.itinerary.forEach((itineraryActivities) => {
        if (!Array.isArray(itineraryActivities.activities)) {
            console.warn("Activities missing for itinerary day:", itineraryActivities);
            return;
        }

        itineraryActivities.activities.forEach((activity) => {
            if (!activity.coordinates ||
                typeof activity.coordinates.longitude !== "number" ||
                typeof activity.coordinates.latitude !== "number") {
                console.warn("Invalid activity coordinates:", activity);
                return;
            }

            const coordinates: IMapMarkerPoint = {
                longitude: activity.coordinates.longitude,
                latitude: activity.coordinates.latitude,
                markerLabel: activity.cityType === "town" ? "Town" : "Village",
                markerDescription: activity.description
            };

            if (!uniqueCoordinatesForPlaces.some(
                ({ longitude, latitude }) =>
                    longitude === coordinates.longitude &&
                    latitude === coordinates.latitude
            )) {
                uniqueCoordinatesForPlaces.push(coordinates);
            }

            if (firstLongitude === null && firstLatitude === null) {
                firstLongitude = activity.coordinates.longitude;
                firstLatitude = activity.coordinates.latitude;
            }
        });
    });

    setPlaceCoordinates(uniqueCoordinatesForPlaces);
    setLongitude(firstLongitude);
    setLatitude(firstLatitude);

    setDefaultCoordinates({
        longitude: firstLongitude ?? 0,
        latitude: firstLatitude ?? 0,
    });
};

    const genreatePlanType = (): string => {
        switch (itineraryPlanState?.planType) {
            case "A":
                return "Plan A";
            case "B":
                return "Plan B";
            case "C":
                return "Plan C";
            default:
                return itineraryPlanState?.planType ?? "Unknown Plan";
        }
    }
    useEffect(() => {
      
    
        plan?.itinerary?.forEach((day, index) => {
            console.log(`Day ${index + 1}:`, day);
            console.log(`Activities ${index + 1}:`, day?.activities);
            console.log(
                `Is activities array ${index + 1}:`,
                Array.isArray(day?.activities)
            );
        });
    
        if (plan) {
            setItineraryPlanState(plan);
            genreateCoordinatesPlace(plan);
        }
    }, [plan]);
    const handleDragEnd = (event: DragEndEvent, dayIndex: number) => {
        const { active, over } = event;
    
        if (!over || active.id === over.id) return;
    
        setItineraryPlanState((previousPlan) => {
            if (!previousPlan) return previousPlan;
    
            const updatedItinerary = [...previousPlan.itinerary];
            const currentDay = { ...updatedItinerary[dayIndex] };
    
            const oldIndex = currentDay.activities.findIndex(
                (_, index) => `${dayIndex}-${index}` === active.id
            );
    
            const newIndex = currentDay.activities.findIndex(
                (_, index) => `${dayIndex}-${index}` === over.id
            );
    
            if (oldIndex === -1 || newIndex === -1) return previousPlan;
    
            currentDay.activities = arrayMove(
                currentDay.activities,
                oldIndex,
                newIndex
            );
    
            updatedItinerary[dayIndex] = currentDay;
    
            const updatedPlan = {
                ...previousPlan,
                itinerary: updatedItinerary,
            };
    
            genreateCoordinatesPlace(updatedPlan);
    
            return updatedPlan;
        });
    };

    return (
        <div className="flex h-full min-h-0 w-full flex-col">
            <Header title={genreatePlanType()} setLongitude={setLongitude} setLatitude={setLatitude} coordinates={defaultCoordinates} />
            <section className="h-[40vh] min-h-[16rem] shrink-0 overflow-hidden rounded-[1.1rem] border border-slate-200 bg-white shadow-[0_12px_24px_rgba(148,163,184,0.14)]">
                <Map markerPoints={placeCoordinates} longitude={longitude || 0} latitude={latitude || 0} />
            </section>
            <section className="mt-4 min-h-0 flex-1 space-y-6 overflow-y-auto pb-4">
    {itineraryPlanState?.itinerary?.map((itineraryActivities, index) => (
        <ItineraryActivitiesBox
            key={`itinerary-activities-box-${index}`}
            day={itineraryActivities.day}
            title={itineraryActivities.title}
            itineraryActivities={itineraryActivities.activities ?? []}
            setLongitude={setLongitude}
            setLatitude={setLatitude}
            dayIndex={index}
            onDragEnd={(event) => handleDragEnd(event, index)}
        />
    ))}
</section>
        </div>
    );
};

export default ItineraryPlan;