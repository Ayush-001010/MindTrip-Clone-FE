import React from "react";
import type ILoaderSection from "./ILoaderSection";
import LoaderSvg from "./LoaderSvg/LoaderSvg";

const LoaderSection: React.FC<ILoaderSection> = () => {
    return (
        <section
            className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-950/45 px-6 backdrop-blur-md"
            role="status"
            aria-live="polite"
            aria-label="Creating your itinerary"
        >
            <div className="flex w-full max-w-[260px] flex-col items-center rounded-2xl border border-zinc-800/80 bg-zinc-950/75 p-5 text-center shadow-2xl shadow-black/40 backdrop-blur-xl">
                <div className="h-28 w-28 sm:h-32 sm:w-32">
                    <LoaderSvg />
                </div>
                <p className="mt-2 text-sm font-semibold text-zinc-100">
                    Crafting your perfect itinerary
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                    Exploring destinations and finding the best experiences for you.
                </p>
            </div>
        </section>
    );
};

export default LoaderSection;