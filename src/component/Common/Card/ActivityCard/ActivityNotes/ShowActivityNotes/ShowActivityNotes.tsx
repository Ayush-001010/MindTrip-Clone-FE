import React from "react";
import type IShowActivityNotes from "./IShowActivityNotes";
import { useGetBlogContext } from "../../../../../Pages/Blog/Blog";
import { MdOutlineEdit } from "react-icons/md";

const ShowActivityNotes: React.FC<IShowActivityNotes> = ({ notes, editHandler }) => {
    const { mode } = useGetBlogContext();
    const lines = notes.split("\n");
    return (
        <section className="mt-4 space-y-1 text-lg font-medium leading-relaxed break-words text-[#dee2e6]">
            {lines.map((line, index) => (
                <p key={index}>
                    {line === "" ? "\u00A0" : line}
                    {mode === "create" && index === lines.length - 1 && (
                        <button
                            type="button"
                            aria-label="Edit notes"
                            onClick={editHandler}
                            className="ml-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-md align-middle text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-300"
                        >
                            <MdOutlineEdit aria-hidden="true" className="text-base" />
                        </button>
                    )}
                </p>
            ))}
        </section>
    );
};

export default ShowActivityNotes;