import React, { useEffect, useState } from "react";
import type IOverview from "./IOverview";
import useItineraryAction from "../../../../../../../../CustomHooks/useItineraryAction";
import type IWeatherResponse from "../../../../../../../../Interface/DataInterface/IWeatherResponse";
import History from "./History/History";
import Weather from "./Weather/Weather";
import YouMightWantToAsk from "./YouMightWantToAsk/YouMightWantToAsk";

const Overview: React.FC<IOverview> = ({ data }) => {
    const { weatherForPlace } = useItineraryAction();
    const [weather, setWeather] = useState<IWeatherResponse | null>(null);

    useEffect(() => {
        if (data.placeName) {
            weatherForPlace(data.placeName)
                .then(weather => {
                    console.log(weather);
                    setWeather(weather);
                })
                .catch(err => {
                    console.error(err);
                });
        }
    }, [data.placeName, weatherForPlace]);

    return (
        <section className="mt-4 p-2">
            <div>
                {weather && <Weather weather={weather} />}
                <p className="text-[#dee2e6] text-lg font-serif">{data.overview}</p>
            </div>
            <History placeHistory={data.placeHistory} />
            <YouMightWantToAsk placeName={data.placeName} questions={data.youMightWantToAsk} />
        </section>
    )
}

export default Overview;