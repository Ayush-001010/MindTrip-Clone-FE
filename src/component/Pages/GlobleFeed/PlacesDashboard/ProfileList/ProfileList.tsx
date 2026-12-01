import React from "react";
import type IProfileList from "./IProfileList";

const ProfileList: React.FC<IProfileList> = ({
    profileData,
    profileSelected,
    disabledUserIds,
    handleProfileSelect,
}) => {
    return (
        <section
            className="flex h-full w-full min-w-0 items-center gap-3 overflow-x-auto px-4 py-2"
            aria-label={`${profileData.length} profile${profileData.length === 1 ? "" : "s"}`}
        >
            {profileData.map((profile) => {
                const isDisabled = disabledUserIds.includes(profile.userID);
                const isSelected = profileSelected === profile.userID;

                return (
                    <section key={profile.userID} className="relative flex shrink-0 items-center">
                        {isSelected && !isDisabled && (
                            <span
                                className="absolute left-1/2 top-0 z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-zinc-900 bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.65)]"
                                aria-label={`${profile.userName} selected`}
                            />
                        )}
                        <button
                            type="button"
                            title={profile.userName}
                            aria-label={`Select ${profile.userName}`}
                            aria-pressed={isSelected}
                            disabled={isDisabled}
                            onClick={() => handleProfileSelect(profile.userID)}
                            className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-zinc-800 bg-zinc-700 text-base font-semibold text-zinc-100 shadow-md shadow-black/40 ring-1 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:h-12 sm:w-12 ${
                                profile.userImage?.length > 0 ? "ring-zinc-700" : "ring-zinc-600"
                            } ${
                                isDisabled
                                    ? "cursor-not-allowed opacity-40 grayscale"
                                    : "cursor-pointer hover:-translate-y-1 hover:scale-105 hover:ring-violet-400"
                            }`}
                        >
                            {profile.userImage?.length > 0 ? (
                                <img src={profile.userImage} alt="" className="h-full w-full object-cover" />
                            ) : (
                                profile.userName?.charAt(0).toUpperCase()
                            )}
                        </button>
                    </section>
                );
            })}
        </section>
    );
};

export default ProfileList;