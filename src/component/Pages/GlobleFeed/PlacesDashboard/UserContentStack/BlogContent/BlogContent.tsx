import React, { useEffect, useState } from "react";
import type IBlogContent from "./IBlogContent";
import useBlogAction from "../../../../../../CustomHooks/useBlogAction";
import useCommonAction from "../../../../../../CustomHooks/useCommonAction";
import type IBlogData from "../../../../../../Interface/DataInterface/IBlogData";
import { resolveBlogImageURLs } from "../../../../Blog/resolveBlogImageURLs";
import Animation from "../../../../Blog/Animation/Animation";
import { PiNewspaperClipping } from "react-icons/pi";
import { BiMoviePlay } from "react-icons/bi";

const modeButton = "flex h-8 w-8 items-center justify-center cursor-pointer text-base transition focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 active:scale-95";

const BlogContent: React.FC<IBlogContent> = ({ id }) => {
    const { fetchBlogById } = useBlogAction();
    const { getImages } = useCommonAction();
    const [blogData, setBlogData] = useState<IBlogData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [mode, setMode] = useState<"blog" | "video">("blog");

    useEffect(() => {
        let cancelled = false;
        const loadBlog = async () => {
            setIsLoading(true);
            setError(null);
            setBlogData(null);
            const response = await fetchBlogById(id);
            if (!response.success || !response.data) {
                if (!cancelled) {
                    setError("Unable to load this blog.");
                    setIsLoading(false);
                }
                return;
            }
            const blog = response.data;
            const activities = await Promise.all((blog.activities ?? []).map(async (activity) => ({
                ...activity,
                images: await resolveBlogImageURLs(activity.images, getImages),
            })));
            if (!cancelled) {
                setBlogData({ ...blog, activities });
                setIsLoading(false);
            }
        };
        if (id) void loadBlog();
        return () => { cancelled = true; };
    }, [id, getImages])

    if (isLoading) {
        return <p className="p-3 text-sm text-zinc-400" role="status">Loading...</p>;
    }
    if (error) {
        return <p className="p-3 text-sm text-zinc-400" role="alert">{error}</p>;
    }

    return (
        <section className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-900/80 p-3 text-zinc-100">
            <div className="mb-3 flex justify-end">
                <div className="flex overflow-hidden rounded-lg border border-zinc-700">
                    <button type="button" aria-label="Show blog" aria-pressed={mode === "blog"} className={`${modeButton} ${mode === "blog" ? "bg-violet-500 text-white" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"}`} onClick={() => setMode("blog")}>
                        <PiNewspaperClipping aria-hidden="true" />
                    </button>
                    <button type="button" aria-label="Show video" aria-pressed={mode === "video"} className={`${modeButton} ${mode === "video" ? "bg-violet-500 text-white" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"}`} onClick={() => setMode("video")}>
                        <BiMoviePlay aria-hidden="true" />
                    </button>
                </div>
            </div>
            {mode === "blog" && (
                <section className="space-y-4">
                    <header className="space-y-2 border-b border-zinc-800 pb-3">
                        <h3 className="break-words text-base font-semibold leading-snug text-zinc-100">{blogData?.tripTitle}</h3>
                        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-400">{blogData?.tripOverview}</p>
                        {blogData && (
                            <div className="flex flex-wrap gap-1.5 text-[10px] font-medium text-zinc-300">
                                <span className="rounded-full bg-zinc-800 px-2 py-1">{blogData.tripDuration} days</span>
                                <span className="rounded-full bg-zinc-800 px-2 py-1">{blogData.activities.length} activities</span>
                                <span className="rounded-full bg-zinc-800 px-2 py-1">
                                    {blogData.activities.filter((activity) => activity.placeName).length} places
                                </span>
                            </div>
                        )}
                    </header>
                    {blogData?.activities.map((activity, index) => (
                        <section key={index} className="relative pl-4">
                            <span aria-hidden="true" className="absolute left-1 top-2 h-full border-l border-dashed border-zinc-700" />
                            <span aria-hidden="true" className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-zinc-900 bg-violet-400" />
                            <div className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-800/40 p-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                                    <span className="text-violet-300">Day {activity.day}</span>
                                    {activity.time && <span>{activity.time}</span>}
                                </div>
                                {activity.placeName && <h4 className="break-words text-sm font-semibold text-zinc-100">{activity.placeName}</h4>}
                                {activity.activityType && <p className="text-xs capitalize text-zinc-400">{activity.activityType}</p>}
                                {activity.images.length > 0 && (
                                    <div className="flex gap-2 overflow-x-auto">
                                        {activity.images.map((image, imgIndex) => (
                                            <img key={imgIndex} src={image} alt={`${activity.placeName || `Activity ${index + 1}`} image ${imgIndex + 1}`} className="h-24 w-32 shrink-0 rounded-md object-cover" />
                                        ))}
                                    </div>
                                )}
                                <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-300">{activity.description}</p>
                                {activity.tips?.length > 0 && (
                                    <div className="border-t border-zinc-700 pt-2">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Tips</p>
                                        <ul className="mt-1 list-inside list-disc space-y-1 break-words text-xs leading-relaxed text-zinc-300">
                                            {activity.tips.map((tip, tipIndex) => <li key={tipIndex}>{tip}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </section>
                    ))}
                </section>
            )}
            {mode === "video" && blogData && (
                <section aria-label="Blog animation" className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                    <Animation blogValue={blogData} blogId={id} />
                </section>
            )}
        </section>
    );
};

export default BlogContent;