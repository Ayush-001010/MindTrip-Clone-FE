import React, { useEffect, useMemo, useState } from "react";
import { Image } from "antd";
import { motion, useReducedMotion } from "framer-motion";
import { IoChevronBack, IoChevronForward, IoImagesOutline, IoPause, IoPlay } from "react-icons/io5";
import useItineraryAction from "../../../../../../../CustomHooks/useItineraryAction";
import { CiLocationOn } from "react-icons/ci";

interface IPhotoGallery {
    placeName: string;
}

const PHOTO_ROTATION_INTERVAL = 5 * 1000;
const overlayButton = "flex cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 p-2 text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95";

const PhotoGallery: React.FC<IPhotoGallery> = ({ placeName }) => {
    const { fetchPlacePhotos } = useItineraryAction();
    const [photos, setPhotos] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [activePhoto, setActivePhoto] = useState<number | null>(null);
    const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
    const [featuredIndex, setFeaturedIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const reduceMotion = useReducedMotion();
    const availablePhotos = useMemo(
        () => photos.filter((photo) => !failedPhotos.includes(photo)),
        [photos, failedPhotos],
    );
    const currentIndex = availablePhotos.length > 0 ? featuredIndex % availablePhotos.length : 0;

    useEffect(() => {
        if (availablePhotos.length < 2 || isPaused || activePhoto !== null) return;
        const timer = window.setInterval(() => {
            setFeaturedIndex((index) => (index + 1) % availablePhotos.length);
        }, PHOTO_ROTATION_INTERVAL);
        return () => window.clearInterval(timer);
    }, [availablePhotos.length, isPaused, activePhoto]);

    useEffect(() => {
        let active = true;
        fetchPlacePhotos(placeName)
            .then((result) => {
                if (active) setPhotos(result);
            })
            .catch((cause: unknown) => {
                if (active) setError(cause instanceof Error ? cause.message : "Could not load place photos.");
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => { active = false; };
    }, [placeName, fetchPlacePhotos, attempt]);

    return (
        <section aria-label={`Photos of ${placeName}`} aria-busy={isLoading}>
            {isLoading ? (
                <div role="status">
                    <span className="sr-only">Loading photos of {placeName}</span>
                    <div className="aspect-[4/3] rounded-xl bg-zinc-800 motion-safe:animate-pulse" aria-hidden="true" />
                </div>
            ) : error ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
                    <p role="alert" className="text-sm text-zinc-300">{error}</p>
                    <button
                        type="button"
                        onClick={() => {
                            setIsLoading(true);
                            setError("");
                            setAttempt((value) => value + 1);
                        }}
                        className="mt-3 cursor-pointer rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 active:scale-95"
                    >
                        Try again
                    </button>
                </div>
            ) : availablePhotos.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-700 p-6 text-center text-sm text-zinc-400">
                    {photos.length === 0 ? `No photos available for ${placeName} yet.` : "The place photos could not be displayed."}
                </p>
            ) : (
                <>
                    <div className="relative aspect-[4/3] overflow-hidden rounded bg-zinc-900 shadow-xl shadow-black/30">
                        <motion.img
                            key={availablePhotos[currentIndex]}
                            src={availablePhotos[currentIndex]}
                            alt={`${placeName}, photo ${currentIndex + 1}`}
                            initial={reduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            onError={() => {
                                const photo = availablePhotos[currentIndex];
                                setFailedPhotos((previous) => previous.includes(photo) ? previous : [...previous, photo]);
                            }}
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span className="absolute left-14 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
                            {currentIndex + 1} / {availablePhotos.length}
                        </span>
                        {availablePhotos.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsPaused((paused) => !paused)}
                                    aria-label={isPaused ? "Resume automatic photo changes" : "Pause automatic photo changes"}
                                    className={`${overlayButton} absolute right-3 top-3`}
                                >
                                    {isPaused ? <IoPlay aria-hidden="true" /> : <IoPause aria-hidden="true" />}
                                </button>
                                <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
                                    <button
                                        type="button"
                                        onClick={() => setFeaturedIndex((currentIndex + availablePhotos.length - 1) % availablePhotos.length)}
                                        aria-label="Previous photo"
                                        className={overlayButton}
                                    >
                                        <IoChevronBack aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFeaturedIndex((currentIndex + 1) % availablePhotos.length)}
                                        aria-label="Next photo"
                                        className={overlayButton}
                                    >
                                        <IoChevronForward aria-hidden="true" />
                                    </button>
                                </div>
                            </>
                        )}
                        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 bg-black/60 p-4">
                            <h2 className="min-w-0 break-words text-lg font-medium opacity-80 text-[#e9ecef] flex items-center">
                                <CiLocationOn size={20} className="inline mr-1" />
                                {placeName}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setActivePhoto(currentIndex)}
                                className={`${overlayButton} gap-2 px-3 text-xs opacity-80 font-medium`}
                            >
                                <IoImagesOutline aria-hidden="true" />
                                Show all photos
                            </button>
                        </div>
                    </div>
                    <Image.PreviewGroup
                        items={availablePhotos.map((photo, index) => ({ src: photo, alt: `${placeName}, photo ${index + 1}` }))}
                        preview={{
                            open: activePhoto !== null,
                            current: activePhoto ?? 0,
                            onOpenChange: (open) => {
                                if (!open) setActivePhoto(null);
                            },
                            onChange: setActivePhoto,
                        }}
                    />
                </>
            )}
        </section>
    );
};

export default PhotoGallery;
