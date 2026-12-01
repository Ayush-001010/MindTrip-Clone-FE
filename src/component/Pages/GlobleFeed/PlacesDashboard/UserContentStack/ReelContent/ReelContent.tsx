import React, { useEffect, useState } from "react";
import type IReelContent from "./IReelContent";
import useReelAction from "../../../../../../CustomHooks/useReelAction";
import type { IMemoriesGeneratedReel } from "../../../../../../Interface/DataInterface/IMemoriesData";
import { parseSavedReel } from "../../../../../../Interface/DataInterface/isGeneratedReel";
import ReelByScript from "../../../../../Common/ReelDisplayBox/ReelByScript/ReelByScript";

const ReelContent: React.FC<IReelContent> = ({ reelId, placeName }) => {
    const { fetchReel } = useReelAction();
    const [result, setResult] = useState<{ key: string; reel: IMemoriesGeneratedReel | null; error: string | null } | null>(null);
    const requestKey = JSON.stringify([placeName, reelId]);

    useEffect(() => {
        let cancelled = false;
        if (!placeName) return;

        const loadReel = async () => {
            const response = await fetchReel(placeName, reelId);
            if (cancelled) return;
            if (!response.success || !response.data) {
                setResult({ key: requestKey, reel: null, error: "Unable to load this reel." });
                return;
            }

            const savedReel = response.data.find((item) => String(item.id) === reelId);
            if (!savedReel?.script) {
                setResult({ key: requestKey, reel: null, error: "This reel has no playable script." });
                return;
            }

            const generatedReel = parseSavedReel(savedReel.script);
            if (!generatedReel) {
                setResult({ key: requestKey, reel: null, error: "This reel has an invalid script." });
            } else {
                setResult({ key: requestKey, reel: generatedReel, error: null });
            }
        };
        void loadReel().catch((error: unknown) => {
            console.error("Unable to load the reel:", error);
            if (!cancelled) setResult({ key: requestKey, reel: null, error: "Unable to load this reel." });
        });
        return () => { cancelled = true; };
    }, [reelId, placeName, requestKey, fetchReel]);

    if (!placeName) return <p role="alert" className="p-3 text-sm text-zinc-400">Select a place to load this reel.</p>;
    if (!result || result.key !== requestKey) return <p role="status" className="p-3 text-sm text-zinc-400">Loading reel...</p>;
    if (result.error) return <p role="alert" className="p-3 text-sm text-zinc-400">{result.error}</p>;

    return (
        <section aria-label="Reel player" className="overflow-hidden rounded-lg border border-zinc-800 bg-black">
            {result.reel && <ReelByScript storyBoard={result.reel} />}
        </section>
    );
};

export default ReelContent;