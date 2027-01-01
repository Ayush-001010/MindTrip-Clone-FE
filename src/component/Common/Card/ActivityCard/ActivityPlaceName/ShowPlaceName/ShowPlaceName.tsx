import React from "react";
import type IShowPlaceName from "./IShowPlaceName";
import { IoLocationOutline } from "react-icons/io5";
import { MdOutlineEdit } from "react-icons/md";
import { useGetBlogContext } from "../../../../../Pages/Blog/Blog";

const ShowPlaceName: React.FC<IShowPlaceName> = ({ placeName, longitude, latitude, editHandler }) => {
    const {mode} = useGetBlogContext();

    return (
        <section className="flex w-full items-center gap-2">
            <p className="truncate text-xl font-bold text-[#f8f9fa]">{placeName.toUpperCase()}</p>
            <IoLocationOutline
                className="shrink-0 cursor-pointer text-xl text-gray-400 transition-colors hover:text-[#f8f9fa]"
                onClick={()=>console.log(`Longitude: ${longitude}, Latitude: ${latitude}`)}
            />
            {mode === "create" && (
                <MdOutlineEdit className="shrink-0 text-gray-400 cursor-pointer" onClick={editHandler} />
            )}
        </section>
    );
};

export default ShowPlaceName;