import React from "react";
import historyIcon from "../SVG/Dirigible.svg";

const History: React.FC<{ placeHistory: string }> = ({ placeHistory }) => (
    <section className="clear-both mt-6 border-t border-zinc-800 pt-5">
        <div className="mb-3 flex items-center gap-2">
            <img src={historyIcon} alt="" aria-hidden="true" className="h-8 w-8 shrink-0" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">History</h3>
        </div>
        <p className="whitespace-pre-line font-serif text-base leading-7 text-zinc-300 sm:text-lg">
            {placeHistory}
        </p>
    </section>
);

export default History;
