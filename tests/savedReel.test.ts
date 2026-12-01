import assert from "node:assert/strict";
import test from "node:test";
import { parseSavedReel } from "../src/Interface/DataInterface/isGeneratedReel.ts";

const script = {
    version: 1,
    title: "Trip",
    template: "default",
    mood: "happy",
    pace: "normal",
    fps: 30,
    width: 344,
    height: 685,
    durationSec: 2,
    durationInFrames: 60,
    audio: { src: "audio.mp3" },
    scenes: [{ index: 0, clipId: "clip", mediaId: 1, type: "photo", src: "image.jpg", durationInFrames: 60 }],
};

test("parses both saved reel formats", () => {
    assert.deepEqual(parseSavedReel(JSON.stringify({ script })), { script });
    assert.deepEqual(parseSavedReel(JSON.stringify(script)), { script });
});

test("rejects malformed or unplayable scripts", () => {
    assert.equal(parseSavedReel("{"), null);
    assert.equal(parseSavedReel(JSON.stringify({ script: { ...script, scenes: [] } })), null);
    assert.equal(parseSavedReel(JSON.stringify({ script: { ...script, audio: {} } })), null);
});
