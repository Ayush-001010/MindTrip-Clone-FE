import APIService from "../Services/APIService";
import { useCallback } from "react";
import axios from "axios";
import type { IItineraryDetails } from "../Interface/DataInterface/IItineraryData";
import type IWeatherResponse from "../Interface/DataInterface/IWeatherResponse";

interface IWeatherApiResponse {
    current: {
        temp_c: number;
        condition: {
            code: number;
        };
    };
    forecast: {
        forecastday: Array<{
            day: {
                daily_chance_of_rain: number;
                daily_chance_of_snow: number;
            };
        }>;
    };
}

const useItineraryAction = () => {
    const apiInstance = new APIService();

    const fetchItineraryForUser = async (userId: string) => {
        const res = await apiInstance.getRequest<IItineraryDetails[]>(`itinerary/user?userId=${userId}`);
        return res;
    }

    const genrateItineraryInvitationLink = async (itineraryId: string , userName: string) => {
        const res = await apiInstance.getRequest<string>(`itinerary/fetchItineraryInvitationLink?itineraryId=${itineraryId}&userName=${userName}`);
        return res.data || "";
    }

    const isValidInvitationLink = async (inviteId: string) => {
        const res = await apiInstance.getRequest<string>(`itinerary/isValidInvitationLink?invitationLink=${inviteId}`);
        return res;
    }

    const addMemberToItinerary = async (itineraryId: string, userId: string) => {
        const res = await apiInstance.getRequest<boolean>(`itinerary/addMemberToItinerary`, {
            itineraryId,
            userId
        });
        return res.data || false;
    }

    const fetchPlacePhotos = useCallback(async (placeName: string): Promise<string[]> => {
        const res = await new APIService().getRequest<string[]>("itinerary/fetchPlacePhotos", { placeName });
        if (!res.success) {
            throw new Error(res.error || "Could not load place photos.");
        }
        if (!Array.isArray(res.data) || res.data.some((photo) => typeof photo !== "string")) {
            throw new Error("The photo service returned an invalid response.");
        }
        return res.data.filter((photo) => photo.trim().length > 0);
    }, []);

    const weatherForPlace = useCallback(async (placeName : string) : Promise<IWeatherResponse> => {
        const { data } = await axios.get<IWeatherApiResponse>("https://api.weatherapi.com/v1/forecast.json", {
            params: {
                key: "2526aeda547a400e9d0150004262112",
                q: placeName,
                days: 1,
            },
        });
        const current = data.current;
        const forecastDay = data.forecast.forecastday[0]?.day;
        if (!current || !forecastDay) {
            throw new Error("WeatherAPI returned incomplete weather data.");
        }

        let condition : "sunny" | "cloudy" | "rainy" | "snowy" | "stormy"  = "sunny";
        if(current.condition.code === 1000) {
            condition = "sunny";
        } else if(current.condition.code === 1003) {
            condition = "cloudy";
        } else if(current.condition.code === 1183) {
            condition = "rainy";
        } else if(current.condition.code === 1210) {
            condition = "snowy";
        } else if(current.condition.code === 1273) {
            condition = "stormy";
        }
        const obj: IWeatherResponse = {
            temperature: current.temp_c,
            condition,
            chanceOfRain: forecastDay.daily_chance_of_rain,
            chanceOfSnow: forecastDay.daily_chance_of_snow,
        };
        return obj;
    },[]);

    const questionAsked = async (placeName: string, userMessage: string) => {
        const response = await apiInstance.getRequest<any>("itinerary/questionAnswerItinerary", { placeName, userMessage });
        return response.data;
    }

    return { fetchItineraryForUser, genrateItineraryInvitationLink, isValidInvitationLink, addMemberToItinerary, fetchPlacePhotos, weatherForPlace, questionAsked };
};

export default useItineraryAction;