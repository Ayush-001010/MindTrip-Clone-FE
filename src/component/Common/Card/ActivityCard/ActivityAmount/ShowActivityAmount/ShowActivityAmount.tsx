import React from "react";
import type IShowActivityAmount from "./IShowActivityAmount";
import { MdOutlineEdit } from "react-icons/md";
import { useGetBlogContext } from "../../../../../Pages/Blog/Blog";

const ShowActivityAmount: React.FC<IShowActivityAmount> = ({ amount, editHandler }) => {
    const { mode } = useGetBlogContext();

    if (!amount) return null;

    return (
        <div className="flex items-center gap-2">
            <p className="text-[#adb5bd] text-sm">
                $:
                <span className="font-semibold ml-1">{amount}</span>
            </p>
            {mode === "create" && (
                <MdOutlineEdit className="shrink-0 text-gray-400 text-sm cursor-pointer" onClick={editHandler} />
            )}
        </div>
    );
};

export default ShowActivityAmount;