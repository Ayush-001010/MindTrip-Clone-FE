import React from "react";
import type IItineraryActivity from "./IItineraryActivity";
import { useGetItineraryCardContext } from "../ItineraryCard";
import DayActivityCard from "../../DayActivityCard/DayActivityCard";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type CollisionDetection,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

type Activity = React.ComponentProps<typeof DayActivityCard>["activity"];

interface SortableActivityProps {
  id: string;
  activity: Activity;
}

interface SortableDayProps {
  id: string;
  dayNumber: number;
  children: React.ReactNode;
}

const getActivityId = (dayNumber: number, activity: Activity) =>
  `activity-${dayNumber}-${activity.placeName}-${activity.coordinates.latitude}-${activity.coordinates.longitude}`;

const SortableDay: React.FC<SortableDayProps> = ({
  id,
  dayNumber,
  children,
}) => {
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
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className="flex flex-col gap-4 border-b border-white/10 pb-6"
    >
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-sm font-semibold text-indigo-200 ring-1 ring-indigo-400/40">
          Day {dayNumber}
        </span>

        <div className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />

        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex shrink-0 cursor-grab touch-none items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-white/45 transition hover:bg-white/10 hover:text-white/90 active:cursor-grabbing"
          aria-label="Drag day to reorder"
          title="Drag to reorder day"
        >
          <span className="text-lg leading-none">⠿</span>
          <span className="hidden sm:inline">Reorder day</span>
        </button>
      </div>

      {children}
    </section>
  );
};

const SortableActivity: React.FC<SortableActivityProps> = ({
  id,
  activity,
}) => {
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
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-xl transition-all duration-200"
    >
      <div className="min-w-0 flex-1">
        <DayActivityCard activity={activity} />
      </div>

      <button
        type="button"
        {...attributes}
        {...listeners}
        className="group flex shrink-0 cursor-grab touch-none items-center justify-center rounded-lg border border-white/10 bg-white/5 px-2.5 py-3 text-lg text-white/40 transition-all duration-200 hover:border-indigo-400/50 hover:bg-indigo-500/15 hover:text-indigo-200 active:scale-95 active:cursor-grabbing"
        aria-label="Drag activity to reorder"
        title="Drag activity to reorder"
      >
        ⠿
      </button>
    </div>
  );
};

const ItineraryActivity: React.FC<IItineraryActivity> = () => {
  const { days, setDays } = useGetItineraryCardContext();
  // Keep a snapshot of the last saved itinerary.
  const [savedDays, setSavedDays] = React.useState(() =>
    JSON.parse(JSON.stringify(days))
  );

  // Check whether the current itinerary differs from the saved version.
  const hasUnsavedChanges = JSON.stringify(days) !== JSON.stringify(savedDays);

  const handleSaveChanges = () => {
    setSavedDays(JSON.parse(JSON.stringify(days)));
  };

  const handleUndoChanges = () => {
    setDays(JSON.parse(JSON.stringify(savedDays)));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Only allow dragging within the corresponding sortable list.
  // Activities can only interact with activities from the same day.
  const collisionDetection: CollisionDetection = (args) => {
    const activeId = String(args.active.id);

    const allowedContainers = args.droppableContainers.filter((container) => {
      const containerId = String(container.id);

      if (activeId.startsWith("day-")) {
        return containerId.startsWith("day-");
      }

      if (activeId.startsWith("activity-")) {
        const dayNumber = activeId.split("-")[1];

        return containerId.startsWith(`activity-${dayNumber}-`);
      }

      return false;
    });

    return closestCenter({
      ...args,
      droppableContainers: allowedContainers,
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    setDays((previousDays) => {
      // CASE 1: Reorder entire days.
      if (activeId.startsWith("day-") && overId.startsWith("day-")) {
        const oldIndex = previousDays.findIndex(
          (day) => `day-${day.day}` === activeId
        );

        const newIndex = previousDays.findIndex(
          (day) => `day-${day.day}` === overId
        );

        if (oldIndex === -1 || newIndex === -1) {
          return previousDays;
        }

        const reorderedDays = arrayMove(previousDays, oldIndex, newIndex);

        // Renumber days while preserving their activities.
        return reorderedDays.map((day, index) => ({
          ...day,
          day: index + 1,
        }));
      }

      // CASE 2: Reorder activities within the same day.
      if (activeId.startsWith("activity-") && overId.startsWith("activity-")) {
        const activeDayNumber = Number(activeId.split("-")[1]);

        const overDayNumber = Number(overId.split("-")[1]);

        // Never allow activities to move between days.
        if (activeDayNumber !== overDayNumber) {
          return previousDays;
        }

        const dayIndex = previousDays.findIndex(
          (day) => day.day === activeDayNumber
        );

        if (dayIndex === -1) return previousDays;

        const updatedDays = [...previousDays];
        const currentDay = { ...updatedDays[dayIndex] };
        const activities = [...currentDay.activities];

        const oldIndex = activities.findIndex(
          (activity) => getActivityId(activeDayNumber, activity) === activeId
        );

        const newIndex = activities.findIndex(
          (activity) => getActivityId(activeDayNumber, activity) === overId
        );

        if (oldIndex === -1 || newIndex === -1) {
          return previousDays;
        }

        // Whole Day activities must remain alone in their day.
        if (
          activities.some((activity) => activity.time === "Whole Day") &&
          activities.length > 1
        ) {
          return previousDays;
        }

        // Preserve the existing time-slot sequence.
        const originalTimeSlots = activities.map((activity) => activity.time);

        const reorderedActivities = arrayMove(activities, oldIndex, newIndex);

        currentDay.activities = reorderedActivities.map((activity, index) => ({
          ...activity,
          time: originalTimeSlots[index],
        }));

        updatedDays[dayIndex] = currentDay;

        return updatedDays;
      }

      return previousDays;
    });
  };

  const dayIds = days.map((day) => `day-${day.day}`);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragEnd={handleDragEnd}
    >
      {/* Save and Undo Toolbar */}

      <div className="mb-5 rounded-xl border border-white/10 bg-[#1C1C22] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-lg">
              ✨
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Edit your itinerary
              </p>

              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/50">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasUnsavedChanges ? "bg-amber-400" : "bg-emerald-400"
                  }`}
                />
                {hasUnsavedChanges ? "Unsaved changes" : "All changes saved"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoChanges}
              disabled={!hasUnsavedChanges}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
            >
              ↶ Undo
            </button>

            <button
              type="button"
              onClick={handleSaveChanges}
              disabled={!hasUnsavedChanges}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35"
            >
              ✓ Save Changes
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-2.5">
          <p className="text-xs text-white/45">
            ⠿ Drag activities to rearrange them within a day. Use the day handle
            to move an entire day.
          </p>
        </div>
      </div>

      <SortableContext items={dayIds} strategy={verticalListSortingStrategy}>
        <section className="flex flex-col gap-8 pb-6">
          {days.map((data) => {
            const activityIds = data.activities.map((activity) =>
              getActivityId(data.day, activity)
            );

            return (
              <SortableDay
                key={`day-${data.day}`}
                id={`day-${data.day}`}
                dayNumber={data.day}
              >
                <SortableContext
                  items={activityIds}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="flex flex-col gap-4 border-l border-white/10 pl-4">
                    {data.activities.map((activity, activityIndex) => (
                      <SortableActivity
                        key={activityIds[activityIndex]}
                        id={activityIds[activityIndex]}
                        activity={activity}
                      />
                    ))}
                  </div>
                </SortableContext>
              </SortableDay>
            );
          })}
        </section>
      </SortableContext>
    </DndContext>
  );
};

export default ItineraryActivity;
