import React from "react";
import type IWeatherResponse from "../../../../../../../../../Interface/DataInterface/IWeatherResponse";
import sunnyIcon from "../SVG/day.svg";
import cloudyIcon from "../SVG/cloudy.svg";
import rainyIcon from "../SVG/rainy-5.svg";
import snowyIcon from "../SVG/snowy-6.svg";
import stormyIcon from "../SVG/thunder.svg";

const generateSvg = (condition: IWeatherResponse["condition"]) => {
    switch (condition) {
        case "sunny":
            return sunnyIcon;
        case "cloudy":
            return cloudyIcon;
        case "rainy":
            return rainyIcon;
        case "snowy":
            return snowyIcon;
        case "stormy":
            return stormyIcon;
        default:
            return "";
    }
};

const Weather: React.FC<{ weather: IWeatherResponse }> = ({ weather }) => (
    <div className="float-left mb-3 mr-4 flex items-center gap-2 pr-3">
        <img src={generateSvg(weather.condition)} alt="" aria-hidden="true" className="h-20 w-20 shrink-0" />
        <div>
            <p className="whitespace-nowrap text-2xl font-semibold tracking-tight text-zinc-100">{weather.temperature}°C</p>
            {weather.chanceOfRain > 5 && (
                <p className="mt-1 whitespace-nowrap text-xs text-zinc-400">Rain: {weather.chanceOfRain}%</p>
            )}
            {weather.chanceOfSnow > 5 && (
                <p className="mt-1 whitespace-nowrap text-xs text-zinc-400">Snow: {weather.chanceOfSnow}%</p>
            )}
        </div>
    </div>
);

export default Weather;
