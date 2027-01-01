import React from "react";
import type IShowActivityType from "./IShowActivityType";
import { TbBrandTripadvisor } from "react-icons/tb";
import { GiMountainClimbing } from "react-icons/gi";
import { MdTempleBuddhist } from "react-icons/md";
import { GiSpeedBoat } from "react-icons/gi";
import { MdOutlineEdit } from "react-icons/md";
import { useGetBlogContext } from "../../../../../Pages/Blog/Blog";

const ShowActivityType: React.FC<IShowActivityType> = ({ activityType, editHandler }) => {
    const { mode } = useGetBlogContext();

    const genratedIcon = () => {
        switch (activityType) {
            case "Attraction":
                return <TbBrandTripadvisor className="shrink-0" />;
            case "Trek":
                return <GiMountainClimbing className="shrink-0" />;
            case "Temple":
                return <MdTempleBuddhist className="shrink-0" />;
            case "Boat Ride":
                return <GiSpeedBoat className="shrink-0" />;
            default:
                return null;
        }
    }
    return (
        <section className="flex w-full justify-start items-center gap-2 text-md font-semibold text-[#adb5bd]">
            <span className="text-gray-400">{genratedIcon()}</span>
            <p>{activityType}</p>
            {mode === "create" && (
                <MdOutlineEdit className="shrink-0 text-gray-400 text-sm cursor-pointer" onClick={editHandler} />
            )}
        </section>
    );
};

export default ShowActivityType;