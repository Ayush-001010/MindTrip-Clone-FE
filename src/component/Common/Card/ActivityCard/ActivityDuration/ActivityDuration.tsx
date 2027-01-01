import React, { useEffect, useState } from "react";
import type IActivityDuration from "./IActivityDuration";
import { useGetBlogContext } from "../../../../Pages/Blog/Blog";
import AddActivityDuration from "./AddActivityDuration/AddActivityDuration";
import moment from "moment";
import ShowActivityDuration from "./ShowActivityDuration/ShowActivityDuration";
import { useGetActivityCardData } from "../ActivityCard";

const ActivityDuration: React.FC<IActivityDuration> = ({}) => {
    const {mode , blogValue} = useGetBlogContext();
    const [value, setValue] = useState<[moment.Moment, moment.Moment] | null>(null);
    const { blogActivity } = useGetActivityCardData();
    const [stopNumber , setStopNumber] = useState<number>(0);

    const editHandler = () => {
        setValue(null);
    }

    useEffect(() => {
        if (blogActivity && blogActivity.time) {
            const [start, end] = blogActivity.time.split(" - ");
            setValue([moment(start, "HH:mm"), moment(end, "HH:mm")]);
            let stopNum = 0;
            blogValue.activities.forEach((activity) => {
                stopNum+=1;
                if(activity.day === blogActivity.day && activity.index === blogActivity.index) {
                    setStopNumber(stopNum);
                    return;
                }
            });
        } else {
            setValue(null);
        }
    }, [blogActivity]);

    return (
        <section className="flex w-full flex-col">
            {mode === "create" && (
                <>
                    {(!value || value.length !== 2 || !value[0] || !value[1]) && <AddActivityDuration setValue={setValue}/>}
                    {(value && value.length === 2 && value[0] && value[1]) && <ShowActivityDuration stopNumber={stopNumber} value={value} editHandler={editHandler}/>}
                </>
            )}
            {mode === "preview" && (
                <>
                    <ShowActivityDuration stopNumber={stopNumber} value={value} editHandler={editHandler}/>
                </>
            )}
        </section>
    );
};

export default ActivityDuration;