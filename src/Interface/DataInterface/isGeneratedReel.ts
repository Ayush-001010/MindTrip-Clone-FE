import type { IMemoriesGeneratedReel, IMemoriesReelScene } from "./IMemoriesData";

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

const isReelScene = (value: unknown): value is IMemoriesReelScene => {
    if (!isRecord(value)) return false;
    return (
        (value.type === "photo" || value.type === "video") &&
        typeof value.index === "number" &&
        typeof value.clipId === "string" &&
        typeof value.mediaId === "number" &&
        typeof value.src === "string" &&
        value.src.length > 0 &&
        typeof value.durationInFrames === "number" &&
        Number.isFinite(value.durationInFrames) &&
        value.durationInFrames > 0
    );
};

export const isGeneratedReel = (value: unknown): value is IMemoriesGeneratedReel => {
    if (!isRecord(value) || !isRecord(value.script)) return false;
    const { script } = value;
    return (
        typeof script.version === "number" &&
        typeof script.title === "string" &&
        typeof script.template === "string" &&
        typeof script.mood === "string" &&
        typeof script.pace === "string" &&
        typeof script.fps === "number" &&
        Number.isFinite(script.fps) &&
        script.fps > 0 &&
        typeof script.width === "number" &&
        Number.isFinite(script.width) &&
        script.width > 0 &&
        typeof script.height === "number" &&
        Number.isFinite(script.height) &&
        script.height > 0 &&
        typeof script.durationSec === "number" &&
        Number.isFinite(script.durationSec) &&
        script.durationSec > 0 &&
        typeof script.durationInFrames === "number" &&
        Number.isFinite(script.durationInFrames) &&
        script.durationInFrames > 0 &&
        isRecord(script.audio) &&
        typeof script.audio.src === "string" &&
        script.audio.src.length > 0 &&
        Array.isArray(script.scenes) &&
        script.scenes.length > 0 &&
        script.scenes.every(isReelScene)
    );
};

export const parseSavedReel = (script: string): IMemoriesGeneratedReel | null => {
    let parsed: unknown;
    try {
        parsed = JSON.parse(script);
    } catch (error) {
        if (error instanceof SyntaxError) return null;
        throw error;
    }

    if (isGeneratedReel(parsed)) return parsed;
    const wrappedScript = { script: parsed };
    return isGeneratedReel(wrappedScript) ? wrappedScript : null;
};
