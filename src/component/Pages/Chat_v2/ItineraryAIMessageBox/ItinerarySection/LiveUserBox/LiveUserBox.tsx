import React from "react";
import { Tooltip } from "antd";
import { useItineraryChatContext } from "../../../ItineraryChat";

const LiveUserBox: React.FC = () => {
    const { liveUserData } = useItineraryChatContext();

    return (
        <div
            className="absolute top-4 right-28 z-20 flex max-w-[calc(100%-8rem)] items-center gap-1 overflow-x-auto rounded-full"
            role="group"
            aria-label="Online itinerary members"
        >
            {liveUserData.map((user) => (
                <Tooltip key={user.userEmail} title={user.userName}>
                    <span
                        tabIndex={0}
                        aria-label={user.userName}
                        className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-sky-300/40 bg-zinc-950/90 text-xs font-semibold uppercase text-sky-200 shadow-md shadow-black/30 backdrop-blur-md transition hover:border-sky-300 hover:bg-sky-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300"
                    >
                        {user.userName.trim().charAt(0) || "?"}
                    </span>
                </Tooltip>
            ))}
        </div>
    );
};

export default LiveUserBox;
