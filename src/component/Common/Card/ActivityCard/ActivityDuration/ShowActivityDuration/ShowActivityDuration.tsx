import React from "react";
import type IShowActivityDuration from "./IShowActivityDuration";
import { CiEdit } from "react-icons/ci";
import { useGetBlogContext } from "../../../../../Pages/Blog/Blog";

const ShowActivityDuration: React.FC<IShowActivityDuration> = ({ value, stopNumber, editHandler }) => {
    const { mode } = useGetBlogContext();

    return (
        <section className="flex w-full items-center gap-2 text-xs font-semibold text-[#09bc8a]">
            {(value && value.length === 2 && value[0] && value[1]) && (
                <div className="flex items-center gap-2">
                    <p>{`${value[0].format("HH:mm")} - ${value[1].format("HH:mm")}`}</p>
                    <p className="m-0">&middot;</p>
                    <p>{`Stop ${stopNumber}`}</p>
                    {mode === "create" && (
                        <>
                            <p className="m-0">&middot;</p>
                            <CiEdit className="cursor-pointer text-[#000] text-lg bg-[#d8f3dc] p-1 rounded-full" onClick={editHandler} />
                        </>
                    )}
                </div>
            )}
        </section>
    );
};

export default ShowActivityDuration;