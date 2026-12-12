
import React from "react";
import type IItineraryActivitiesBox from "./IItineraryActivitiesBox";
import ActivityBox from "./ActivityBox/ActivityBox";

import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";

import {
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

interface SortableActivityProps {
    id: string;
    children: React.ReactNode;
}

const SortableActivity: React.FC<SortableActivityProps> = ({ id, children }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    return (
        <section
            ref={setNodeRef}
            style={style}
            className="flex items-center gap-2"
        >
      <button
    type="button"
    {...attributes}
    {...listeners}
    className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded-lg border border-white/15 bg-white/10 px-2 py-3 text-xl text-white hover:bg-white/20 active:cursor-grabbing"
    aria-label="Drag activity"
    title="Drag to reorder"
>
    ⠿
</button>

            <div className="min-w-0 flex-1">
                {children}
            </div>
        </section>
    );
};

const ItineraryActivitiesBox: React.FC<IItineraryActivitiesBox> = ({
    itineraryActivities,
    day,
    title,
    setLongitude,
    setLatitude,
    dayIndex,
    onDragEnd,
}) => {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );
    const activityIds = itineraryActivities.map(
        (_, index) => `${dayIndex}-${index}`
    );

    return (
        <section>
            <section className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-400/10 text-sm font-bold text-sky-300">
                    {day.toString()}
                </span>

                <div>
                    <p className="text-sm font-bold text-[#e9ecef]">
                        Day {day.toString()}
                    </p>
                    <p className="text-xs text-[#adb5bd]">{title}</p>
                </div>
            </section>

            <DndContext
    sensors={sensors}
    collisionDetection={closestCenter}
    onDragEnd={onDragEnd}
>
                <SortableContext
                    items={activityIds}
                    strategy={verticalListSortingStrategy}
                >
                    <section  className="mt-2">
                        {itineraryActivities.map((activity, index) => (
                            <section
                                key={activityIds[index]}
                                className="flex flex-col items-center"
                            >
                                <div className="w-full border-y border-white/10 py-4">
                                    <SortableActivity id={activityIds[index]}>
                                        <ActivityBox
                                            activity={activity}
                                            setLongitude={setLongitude}
                                            setLatitude={setLatitude}
                                        />
                                    </SortableActivity>
                                </div>

                                {index < itineraryActivities.length - 1 && (
                                    <div className="flex h-12 items-center justify-center">
                                        <div className="h-full w-px rounded-full bg-gradient-to-b from-white/0 via-white/30 to-white/0" />
                                    </div>
                                )}
                            </section>
                        ))}
                    </section>
                </SortableContext>
            </DndContext>
        </section>
    );
};

export default ItineraryActivitiesBox;
