import React from "react";
import type IProfilejourney from "./IProfilejourney";
import { IoMdCheckmarkCircleOutline, IoMdCloseCircleOutline } from "react-icons/io";
import { Tooltip } from "antd";

const Profilejourney: React.FC<IProfilejourney> = ({
    data,
    setProfileSelected,
    profileSelected,
    disabledUserIds,
    setDisabledUserIds,
}) => {
    const toggleUserDisabled = (userID: string) => {
        setDisabledUserIds(
            disabledUserIds.includes(userID)
                ? disabledUserIds.filter((id) => id !== userID)
                : [...disabledUserIds, userID],
        );
    };

    return (
        <section className="flex w-max min-w-full items-center py-6">
            {[...data].map((profile, index) => {
                const isDisabled = disabledUserIds.includes(profile.userID);
                const isSelected = profileSelected === profile.userID;
                const isUpper = index % 2 === 0;

                return (
                    <section key={profile.userID} className="relative h-56 w-56 shrink-0">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 250 250"
                            className={`pointer-events-none absolute inset-0 h-full w-full ${
                                isUpper ? "text-violet-400" : "text-zinc-600"
                            }`}
                        >
                            <path
                                d={isUpper
                                    ? "M 0 125 C 40 95 70 80 125 80 C 180 80 210 95 250 125"
                                    : "M 0 125 C 40 155 70 170 125 170 C 180 170 210 155 250 125"}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                            />
                        </svg>
                        <button
                            type="button"
                            title={profile.userName}
                            aria-label={`Select ${profile.userName}`}
                            aria-pressed={isSelected}
                            disabled={isDisabled}
                            onClick={() => setProfileSelected(profile.userID)}
                            className={`absolute left-1/2 z-10 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full border-2 border-zinc-900 bg-zinc-800 text-lg font-semibold text-zinc-100 shadow-lg shadow-black/40 ring-2 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 ${
                                isUpper ? "top-[32%]" : "top-[68%]"
                            } -translate-y-1/2 ${
                                isDisabled
                                    ? "cursor-not-allowed opacity-40 grayscale ring-zinc-700"
                                    : "cursor-pointer hover:scale-105 hover:ring-violet-400 active:scale-95"
                            } ${
                                isSelected ? "ring-violet-400" : "ring-zinc-600"
                            }`}
                        >
                            {profile.userImage ? (
                                <img
                                    src={profile.userImage}
                                    alt=""
                                    className="h-full w-full rounded-full object-cover"
                                />
                            ) : (
                                <span aria-hidden="true">
                                    {profile.userName?.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </button>
                        <span
                            className={`absolute left-1/2 z-10 max-w-36 -translate-x-1/2 truncate rounded-full bg-zinc-900/90 px-2.5 py-1 text-xs font-medium shadow-md shadow-black/30 ${
                                isUpper ? "top-[calc(32%_+_2rem)]" : "top-[calc(68%_+_2rem)]"
                            } ${
                                isDisabled ? "text-zinc-500 line-through" : "text-zinc-100"
                            }`}
                        >
                            {profile.userName}
                        </span>
                        <Tooltip title={isDisabled ? "Enable user" : "Disable user"}>
                            <button
                                type="button"
                                aria-label={`${isDisabled ? "Enable" : "Disable"} ${profile.userName}`}
                                aria-pressed={isDisabled}
                                onClick={() => toggleUserDisabled(profile.userID)}
                                className={`absolute left-[calc(50%_+_1.1rem)] z-20 flex h-7 w-7 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-lg shadow-md shadow-black/40 transition hover:scale-110 hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 ${
                                    isUpper
                                        ? "top-[calc(32%_-_1.25rem)]"
                                        : "top-[calc(68%_-_1.25rem)]"
                                } ${
                                    isDisabled
                                        ? "text-violet-300"
                                        : "text-zinc-400 hover:text-white"
                                }`}
                            >
                                {isDisabled ? (
                                    <IoMdCheckmarkCircleOutline aria-hidden="true" />
                                ) : (
                                    <IoMdCloseCircleOutline aria-hidden="true" />
                                )}
                            </button>
                        </Tooltip>
                    </section>
                );
            })}
        </section>
    );
};

export default Profilejourney;