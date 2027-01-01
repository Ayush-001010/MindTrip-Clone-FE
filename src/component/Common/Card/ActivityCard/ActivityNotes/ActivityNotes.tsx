import React, { useEffect, useState } from "react";
import type IActivityNotes from "./IActivityNotes";
import { useGetBlogContext } from "../../../../Pages/Blog/Blog";
import { useGetActivityCardData } from "../ActivityCard";
import AddActivityNotes from "./AddActivityNotes/AddActivityNotes";
import ShowActivityNotes from "./ShowActivityNotes/ShowActivityNotes";

const ActivityNotes: React.FC<IActivityNotes> = () => {
    const { mode } = useGetBlogContext();
    const [notes, setNotes] = useState<string>("");
    const [isStopEditing, setIsStopEditing] = useState<boolean>(false);
    const { blogActivity } = useGetActivityCardData();
    const { saveChangeToBlog } = useGetBlogContext();
    const { indexNumber } = useGetActivityCardData();

    const editHandler = () => {
        setIsStopEditing(false);
    };

    useEffect(() => {
        if (blogActivity && blogActivity.description.length > 0) {
            setNotes(blogActivity.description);
            setIsStopEditing(true);
        }
    }, [blogActivity]);

    useEffect(() => {
        const timeoutID = setTimeout(() => {
            if (isStopEditing && mode === "create") {
                saveChangeToBlog("activities", notes, indexNumber, "description");
            }
        }, 400);
        return () => clearTimeout(timeoutID);
    }, [isStopEditing]);

    return (
        <div>
            {mode === "create" && (
                <>
                    {!isStopEditing && <AddActivityNotes setNotes={setNotes} setIsStopEditing={setIsStopEditing} />}
                    {isStopEditing && notes !== "" && <ShowActivityNotes notes={notes} editHandler={editHandler} />}
                </>
            )}
            {mode === "preview" && notes !== "" && <ShowActivityNotes notes={notes} editHandler={editHandler} />}
        </div>
    );
};

export default ActivityNotes;