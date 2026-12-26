import React, { useEffect, useState } from "react";
import type IOverview from "./IOverview";
import useItineraryAction from "../../../../../../../../CustomHooks/useItineraryAction";
import type IWeatherResponse from "../../../../../../../../Interface/DataInterface/IWeatherResponse";
import sunnyIcon from "./SVG/day.svg";
import cloudyIcon from "./SVG/cloudy.svg";
import rainyIcon from "./SVG/rainy-5.svg";
import snowyIcon from "./SVG/snowy-6.svg";
import stormyIcon from "./SVG/thunder.svg";
import historyIcon from "./SVG/Dirigible.svg";
import { BsQuestionCircle } from "react-icons/bs";
import { useSelector } from "react-redux";
import type Store from "../../../../../../../../Redux/Store";
import { useItineraryChatContext } from "../../../../../ItineraryChat";

const Overview: React.FC<IOverview> = ({ data }) => {
    const { weatherForPlace } = useItineraryAction();
    const { sendMessageToAgent, isLoading } = useItineraryChatContext();
    const userID = useSelector((state: ReturnType<typeof Store.getState>) => state.userDetails.userID);
    const [weather, setWeather] = useState<IWeatherResponse | null>(null);
    const [youMightWantToAsk , setYouMightWantToAsk] = useState<{
        question:string,
        answer:string,
        isAlreadyAsked: boolean
    }[]>([]);
    const [question, setQuestion] = useState("");

    const handleSendQuestion = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const message = {
            userMessage: question.trim(),
            placeName: data.placeName
        }
        if (!message || !userID || isLoading) return;
        sendMessageToAgent(JSON.stringify(message), userID);
        setQuestion("");
    };

    const genrateSvg = (condition: "sunny" | "cloudy" | "rainy" | "snowy" | "stormy") => {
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

    const handleQuestionAsked = (index: number) => {
        
    };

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

    useEffect(()=>{
        if(data.youMightWantToAsk && data.youMightWantToAsk.length > 0) {
            setYouMightWantToAsk(data.youMightWantToAsk.map(item => {
                return {
                    answer: "",
                    question: item,
                    isAlreadyAsked: false
                }
            }));
        }
    },[data.youMightWantToAsk])

    return (
        <section className="mt-4 p-2">
            <div>
                {weather && (
                    <div className="float-left mb-3 mr-4 flex items-center gap-2 pr-3">
                        <img src={genrateSvg(weather.condition)} alt="" aria-hidden="true" className="h-20 w-20 shrink-0" />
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
                )}
                <p className="text-[#dee2e6] text-lg font-serif">{data.overview}</p>
            </div>
            <section className="clear-both mt-6 border-t border-zinc-800 pt-5">
                <div className="mb-3 flex items-center gap-2">
                    <img src={historyIcon} alt="" aria-hidden="true" className="h-8 w-8 shrink-0" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">History</h3>
                </div>
                <p className="whitespace-pre-line font-serif text-base leading-7 text-zinc-300 sm:text-lg">
                    {data.placeHistory}
                </p>
            </section>
            <section className="clear-both mt-6 border-t border-zinc-800 pt-5">
                <div className="mb-3 flex items-center gap-2">
                    <BsQuestionCircle className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">You Want to Ask</h3>
                </div>
                {youMightWantToAsk.map((questionItem, index) => (
                    <div key={index} className="mb-2 p-2 hover:text-[#6c757d] cursor-pointer text-[#f8f9fa]">
                        <p className="float-left">Q )</p>
                        <p className="ml-6">{questionItem.question}</p>
                    </div>
                ))}
                <form className="mt-4" onSubmit={handleSendQuestion}>
                    <textarea
                        aria-label="Ask a question"
                        placeholder="Ask a question..."
                        rows={3}
                        value={question}
                        onChange={(event) => setQuestion(event.target.value)}
                        className="w-full resize-y rounded-xl border border-zinc-700 bg-transparent px-4 py-3 text-sm leading-6 text-zinc-100 placeholder:text-zinc-500 transition-colors hover:border-zinc-500 focus-visible:border-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40"
                    />
                    <div className="mt-3 flex justify-end">
                        <button
                            type="submit"
                            disabled={!question.trim() || !userID || isLoading}
                            className="rounded-lg bg-violet-500 px-6 py-2 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                        >
                            Send
                        </button>
                    </div>
                </form>
            </section>
        </section>
    )
}

export default Overview;