import React, { useEffect, useRef, useState } from "react";
import type IHeader from "./IHeader";
import { useGetBlogContext } from "../Blog";
import { MdOutlineEdit } from "react-icons/md";
import { GoShare } from "react-icons/go";
import { MdFavoriteBorder } from "react-icons/md";
import Publish from "./Publish/Publish";
import useBlogAction from "../../../../CustomHooks/useBlogAction";
import { useParams } from "react-router-dom";
import CoverImageCropper from "./CoverImageCropper/CoverImageCropper";
import type { IPlaceOption } from "../../../Common/Card/ActivityCard/ActivityPlaceName/ActivityPlaceName";

const Header: React.FC<IHeader> = ({ selectedDay }) => {
    const { mode, blogValue, saveChangeToBlog, setMode } = useGetBlogContext();
    const { saveBlog, searchPlaceName } = useBlogAction();
    const { totalSpent } = blogValue ?? { totalSpent: 0 };
    const [isPublish, setPublish] = useState(false);
    const [draftStatus, setDraftStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
    const { blogId } = useParams();
    const coverImageInputRef = useRef<HTMLInputElement>(null);
    const headerRef = useRef<HTMLElement>(null);
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [sourceImage, setSourceImage] = useState<string | null>(null);
    const [cropAspect, setCropAspect] = useState(16 / 9);
    const [imageError, setImageError] = useState("");
    const [placeResults, setPlaceResults] = useState<{ startPoint: IPlaceOption[]; endPoint: IPlaceOption[] }>({ startPoint: [], endPoint: [] });
    const [startPointQuery, setStartPointQuery] = useState("");
    const [endPointQuery, setEndPointQuery] = useState("");
    const [startingPoint, setStartingPoint] = useState<string | null>(blogValue?.startingPoint ?? null);
    const [endingPoint, setEndingPoint] = useState<string | null>(blogValue?.endingPoint ?? null);

    useEffect(() => () => {
        if (sourceImage) URL.revokeObjectURL(sourceImage);
    }, [sourceImage]);
    useEffect(() => () => {
        if (coverImage) URL.revokeObjectURL(coverImage);
    }, [coverImage]);
    useEffect(() => {
        if (blogValue?.coverImage && typeof blogValue.coverImage === "object") {
            setCoverImage(URL.createObjectURL(blogValue.coverImage));
            setCropAspect(blogValue.coverImageAspect);
        }
    }, [blogValue.coverImage]);

    const openPublish = () => {
        setPublish(true);
    };
    const closePublish = () => {
        setPublish(false);
    };
    const setCoverImageHandler = () => {
        coverImageInputRef.current?.click();
    };
    const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setImageError("Please select an image file.");
            return;
        }
        const header = headerRef.current;
        if (header && header.clientWidth > 0 && header.clientHeight > 0) {
            setCropAspect(header.clientWidth / header.clientHeight);
            saveChangeToBlog("cropAspect", header.clientWidth / header.clientHeight);
        }
        setImageError("");
        setSourceImage(URL.createObjectURL(file));
        saveChangeToBlog("coverImage", file);
    };
    const saveAsDraft = async () => {
        if (!blogValue || draftStatus === "saving") return;
        console.log("Blog ID:", blogId);

        setDraftStatus("saving");
        const response = await saveBlog(
            {
                ...blogValue,
                id: blogId ?? "",

            },
            blogValue.profileTitle ?? "",
            blogValue.profileIcon ?? "",
            [],
            blogValue.metaData ?? [],
            true
        );
        setDraftStatus(response.success ? "saved" : "error");
    };
    const searchPlaceHandler = async (query: string) => {
        if (!query) return [];
        const results = await searchPlaceName(query);
        return results;
    };
    const handleStartingAndEndingPoints = (placeName: string | null, type: "start" | "end") => {
        if (type === "start") {
            setStartingPoint(placeName);
            saveChangeToBlog("startingPoint", placeName);
            setPlaceResults(prev => ({ ...prev, startPoint: [] }));
        } else {
            setEndingPoint(placeName);
            saveChangeToBlog("endingPoint", placeName);
            setPlaceResults(prev => ({ ...prev, endPoint: [] }));
        }
    };

    useEffect(() => {
        const timeOutObj = setTimeout(async () => {
            if (startPointQuery) {
                const startResults = await searchPlaceHandler(startPointQuery);
                setPlaceResults(prev => ({ ...prev, startPoint: startResults }));
            }
            if (endPointQuery) {
                const endResults = await searchPlaceHandler(endPointQuery);
                setPlaceResults(prev => ({ ...prev, endPoint: endResults }));
            }
        }, 300);
        return () => clearTimeout(timeOutObj);
    }, [startPointQuery, endPointQuery]);


    return (
        <header ref={headerRef} style={{ backgroundImage: coverImage ? `url(${coverImage})` : undefined }} className="flex min-h-96 flex-col gap-4 border-b border-slate-700/60 bg-cover bg-center px-4 py-4 lg:flex-row lg:items-start lg:justify-between">
            <section className="flex w-full min-w-0 flex-1 flex-col items-start justify-end lg:w-auto lg:self-stretch">
                <section className="flex w-full min-w-0 items-center gap-3">
                    <input
                        value={blogValue?.tripTitle ?? ""}
                        onChange={(e) => saveChangeToBlog("tripTitle", e.target.value)}
                        type="text"
                        readOnly={mode !== "create"}
                        placeholder={mode === "create" ? "Name Your Adventure" : ""}
                        className={mode === "create" ? "w-full max-w-sm border-b border-[#ced4da]/70 pb-1 text-2xl font-semibold tracking-tight text-[#fff] placeholder:text-[#fff]/60 focus:outline-none sm:max-w-md md:max-w-xl lg:max-w-2xl" : "w-full max-w-xl text-5xl font-semibold tracking-tight text-[#fff] placeholder:text-[#fff]/60 focus:outline-none"}
                    />
                    {mode === "create" && <MdOutlineEdit className="shrink-0 cursor-pointer text-lg text-[#ced4da] transition-opacity hover:opacity-80" />}
                </section>
                <section className="mt-3 w-full min-w-0 lg:max-w-4xl">
                    {mode === "create" && (
                        <div className="flex w-full min-w-0 items-start gap-3">
                            <textarea
                                value={blogValue?.tripOverview ?? ""}
                                onChange={(e) => saveChangeToBlog("tripOverview", e.target.value)}
                                placeholder="Describe Your Adventure"
                                className="block min-h-10 w-full min-w-0 resize-y border-b border-[#ced4da]/70 pb-1 text-sm font-medium leading-5 text-[#fff] placeholder:text-[#fff]/60 focus:outline-none"
                            >
                            </textarea>
                            <p className="mb-0 mt-1">
                                <MdOutlineEdit className="inline-block cursor-pointer text-lg text-[#fff] transition-opacity hover:opacity-80" />
                            </p>
                        </div>
                    )}
                    {mode === "preview" && blogValue?.tripOverview && (
                        <p className="m-0 max-w-3xl text-md font-medium leading-5 text-[#fff]">{blogValue.tripOverview}</p>
                    )}
                </section>
                <section className="@container mt-4 flex w-full flex-wrap items-end gap-x-6 gap-y-3 text-sm text-[#dee2e6]">
                    {mode === "create" && (
                        <div className="grid w-full max-w-3xl grid-cols-1 gap-3 @md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @md:items-end">
                            <div className="relative min-w-0">
                                <div className={"flex items-center gap-2 border-b border-[#ced4da]/70 pb-0.5 transition-colors hover:border-zinc-300 focus-within:border-zinc-100"}>
                                    <input id="starting-point" type="text" placeholder="Select Starting Point" className={"h-8 w-full min-w-0 bg-transparent text-sm font-semibold text-[#dee2e6] outline-none placeholder:text-[#ced4da]/60"} value={startingPoint ?? startPointQuery} onChange={(e) => setStartPointQuery(e.target.value)} />
                                    <MdOutlineEdit aria-hidden="true" className="shrink-0 text-zinc-400" />
                                </div>
                                {placeResults.startPoint.length > 0 && (
                                    <ul className={"absolute left-0 right-0 top-full z-10 mt-1 max-h-48 overflow-auto rounded-lg border border-zinc-700 bg-zinc-900 py-1 text-sm text-zinc-100 shadow-lg shadow-black/30"}>
                                        {placeResults.startPoint.map((option, index) => (
                                            <li className={"cursor-pointer px-3 py-2 transition-colors hover:bg-zinc-700"} key={index} onClick={() => handleStartingAndEndingPoints(option.place_name, "start")}>{option.place_name}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="relative min-w-0">
                                <div className={"flex items-center gap-2 border-b border-[#ced4da]/70 pb-0.5 transition-colors hover:border-zinc-300 focus-within:border-zinc-100"}>
                                    <input id="ending-point" type="text" placeholder="Select Ending Point" className={"h-8 w-full min-w-0 bg-transparent text-sm font-semibold text-[#dee2e6] outline-none placeholder:text-[#ced4da]/60"} value={endingPoint ?? endPointQuery} onChange={(e) => setEndPointQuery(e.target.value)} />
                                    <MdOutlineEdit aria-hidden="true" className="shrink-0 text-zinc-400" />
                                </div>
                                {placeResults.endPoint.length > 0 && (
                                    <ul className={"absolute left-0 right-0 top-full z-10 mt-1 max-h-48 overflow-auto rounded-lg border border-zinc-700 bg-zinc-900 py-1 text-sm text-zinc-100 shadow-lg shadow-black/30"}>
                                        {placeResults.endPoint.map((option, index) => (
                                            <li className={"cursor-pointer px-3 py-2 transition-colors hover:bg-zinc-700"} key={index} onClick={() => handleStartingAndEndingPoints(option.place_name, "end")}>{option.place_name}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="ml-2">
                                <p className="m-0 font-medium text-[#ced4da]">Duration:</p>
                                    <section>
                                        <select value={blogValue?.tripDuration ?? 1} onChange={(e) => saveChangeToBlog("tripDuration", Number(e.target.value))} className="w-[30px] cursor-pointer text-sm font-medium text-[#dee2e6] outline-none transition-colors hover:border-slate-300/70 focus:border-slate-300/70">
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                            <option value="4">4</option>
                                            <option value="5">5</option>
                                        </select>
                                    </section>
                            </div>
                        </div>
                    )}
                    { ( mode === "preview" && (blogValue?.startingPoint && blogValue?.endingPoint)) && (
                        <div className="flex justify-between flex-col">
                            <div className="flex items-center gap-2">
                                <p className="bg-[#f5f3f4] p-2 rounded-xl text-[#161a1d] text-xs font-medium">{blogValue?.startingPoint}</p>
                                <p className="text-[#fff]">&rarr;</p>
                                <p className="bg-[#f5f3f4] p-2 rounded-xl text-[#161a1d] text-xs font-medium">{blogValue?.endingPoint}</p>
                            </div>
                        </div>
                    )}
                </section>
            </section>
            <section className="flex flex-wrap items-center gap-3 lg:justify-end">
                {(mode === "create" || window.location.href.includes("/#/blog/create")) && (
                    <>
                        <button
                            onClick={saveAsDraft}
                            disabled={draftStatus === "saving"}
                            className="rounded-full hover:bg-[#393d3f] hover:border-none hover:text-[#eff1f3] cursor-pointer border border-slate-500/70 px-4 py-1.5 text-sm font-medium text-[#dee2e6] transition-colors"
                            aria-live="polite"
                        >
                            {draftStatus === "saving"
                                ? "Saving..."
                                : draftStatus === "saved"
                                    ? "Draft Saved"
                                    : draftStatus === "error"
                                        ? "Try Again"
                                        : "Save As Draft"}
                        </button>
                        <button onClick={setCoverImageHandler} className="rounded-full hover:bg-[#393d3f] hover:border-none hover:text-[#eff1f3] cursor-pointer border border-slate-500/70 px-4 py-1.5 text-sm font-medium text-[#dee2e6] transition-colors">
                            Set Cover Image
                        </button>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="cover-image-input"
                            ref={coverImageInputRef}
                            onChange={handleCoverImageChange}
                        />
                        {imageError && <p role="alert" className="w-full text-sm text-red-300">{imageError}</p>}
                        <button onClick={openPublish} className="rounded-full hover:bg-[#393d3f] hover:border-none hover:text-[#eff1f3] cursor-pointer border border-slate-500/70 px-4 py-1.5 text-sm font-medium text-[#dee2e6] transition-colors">
                            Publish
                        </button>
                        {mode === "create" && (
                            <button onClick={() => setMode("preview")} className="rounded-full hover:bg-[#393d3f] hover:border-none hover:text-[#eff1f3] cursor-pointer border border-slate-500/70 px-4 py-1.5 text-sm font-medium text-[#dee2e6] transition-colors">
                                Preview
                            </button>
                        )}
                        {mode === "preview" && (
                            <button onClick={() => setMode("create")} className="rounded-full hover:bg-[#393d3f] hover:border-none hover:text-[#eff1f3] cursor-pointer border border-slate-500/70 px-4 py-1.5 text-sm font-medium text-[#dee2e6] transition-colors">
                                Edit
                            </button>
                        )}
                    </>
                )}
                {mode === "preview" && (
                    <button className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600/70 text-[#ced4da] transition-colors hover:border-slate-300/70 hover:text-[#dee2e6]">
                        <GoShare className="inline-block text-lg" />
                    </button>
                )}
                {mode === "preview" && (
                    <button className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600/70 text-[#ced4da] transition-colors hover:border-slate-300/70 hover:text-[#dee2e6]">
                        <MdFavoriteBorder className="inline-block text-lg" />
                    </button>
                )}
            </section>
            {sourceImage && (
                <CoverImageCropper
                    image={sourceImage}
                    aspect={cropAspect}
                    onCancel={() => setSourceImage(null)}
                    onApply={(blob) => {
                        setCoverImage(URL.createObjectURL(blob));
                        setSourceImage(null);
                    }}
                />
            )}
            <Publish isOpen={isPublish} onClose={closePublish} />
        </header>
    );
};

export default Header;