import type { IAnimationVideoType } from "../blogTimeline";
import type ICaseFile from "./CaseFile/ICaseFile";

export default interface IBlogAnimation {
    sence : IAnimationVideoType[];
    isPlaying: boolean;
    caseFile: ICaseFile;
}