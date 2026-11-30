import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { BlogDay } from "../../blogTimeline";

const pageFace = "@container absolute inset-0 overflow-hidden border-2 border-[#625438]/60 bg-[#e1d3a9] text-[#29271f] shadow-[12px_18px_0_#302b2330,0_24px_50px_#10152b60] [backface-visibility:hidden]";
const pageTexture = "pointer-events-none absolute inset-0 bg-[radial-gradient(#53452c45_1.5px,transparent_1.5px)] bg-size-[13px_13px]";
const pageBorder = "pointer-events-none absolute inset-[2%] border-[3px] border-dotted border-[#514831]/40";

const SlideImages = React.memo(({ images }: { images: (string | File)[] }) => {
    const visibleImages = images.slice(0, 5);
    if (visibleImages.length === 0) return null;

    const order = visibleImages.length === 3 ? [0, 2, 1]
        : visibleImages.length === 5 ? [0, 1, 4, 2, 3]
        : visibleImages.map((_, index) => index);
    const layout = visibleImages.length === 1 ? "grid-cols-1 grid-rows-1"
        : visibleImages.length === 2 ? "grid-cols-2 grid-rows-2"
        : visibleImages.length === 3 ? "grid-cols-1 grid-rows-3"
        : visibleImages.length === 4 ? "grid-cols-2 grid-rows-2"
        : "grid-cols-2 grid-rows-3";

    return (
        <div className={`grid min-h-0 flex-1 gap-[3%] ${layout}`}>
            {order.map((imageIndex, position) => {
                const image = visibleImages[imageIndex];
                const placement = visibleImages.length === 2 && position === 1 ? "col-start-2"
                    : visibleImages.length === 5 && position === 2 ? "col-span-2 w-1/2 justify-self-center"
                    : "";
                return (
                    <figure key={imageIndex} className={`min-h-0 overflow-hidden border-[6px] border-[#f2e7c7] bg-[#29271f] shadow-[4px_5px_0_#51483170] ${placement}`}>
                        <img
                            src={typeof image === "string" ? image : URL.createObjectURL(image)}
                            alt={`Travel photo ${imageIndex + 1}`}
                            className="h-full w-full object-contain"
                        />
                    </figure>
                );
            })}
        </div>
    );
});

const DayScene: React.FC<{ content: BlogDay; durationInFrames: number }> = ({ content, durationInFrames }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const slideCount = content.slides.length;
    const pageInterval = durationInFrames / Math.max(1, slideCount);

    console.log("Content:", content);

    return (
        <AbsoluteFill className="day-sence-bg">
            <header className="pointer-events-none absolute inset-x-[8%] top-[5%] flex items-center justify-between border-b border-[#fff3d6]/40 pb-[1%] font-mono text-[22px] font-bold tracking-[0.2em] text-[#fff3d6] uppercase">
                <span>Travel documentary</span>
                <span>Chapter {String(content.day).padStart(2, "0")}</span>
            </header>
            <section className="flex h-full items-center justify-center">
                <section className="relative h-[76%] w-[38%] translate-x-1/2 [perspective:1800px]">
                    {/* Inside Book */}
                    {[...content.slides, null].map((slide, index) => {
                        const start = index * pageInterval + pageInterval * 0.05;
                        const end = start + Math.min(fps * 1.2, pageInterval * 0.3);
                        const rotation = index < slideCount && end > start
                            ? interpolate(frame, [start, end], [0, -180], {
                                easing: Easing.inOut(Easing.ease),
                                extrapolateLeft: "clamp",
                                extrapolateRight: "clamp",
                            })
                            : 0;
                        const zIndex = rotation === 0
                            ? slideCount - index
                            : rotation === -180
                                ? slideCount + index + 1
                                : slideCount * 2 + 1;
                        return (
                            <div id={`paper-${index}`} key={index} className="absolute inset-0 origin-left [transform-style:preserve-3d]" style={{ zIndex, transform: `rotateY(${rotation}deg)` }}>
                                {/* Front side of the paper */}
                                <div id={`front-${index}`} className={pageFace}>
                                    <div aria-hidden="true" className={pageTexture} />
                                    <div aria-hidden="true" className={pageBorder} />
                                    {index === 0 ? (
                                        <div className="relative flex h-full flex-col justify-between border-l-[12px] border-[#514831] p-[8%]">
                                            <p className="border-b-2 border-[#29271f] pb-[4%] font-mono text-[clamp(12px,3cqw,22px)] font-bold tracking-[0.2em] text-[#514831] uppercase">Travel documentary / Journal</p>
                                            <div>
                                                <p className="font-mono text-[clamp(14px,4cqw,28px)] font-bold tracking-[0.18em] text-[#a33323] uppercase">Chapter {String(content.day).padStart(2, "0")}</p>
                                                <h2 className="mt-[4%] font-fraunces text-[clamp(32px,11cqw,80px)] leading-none font-black text-shadow-[2px_3px_0_#6d8b72]">Day {content.day}</h2>
                                                <p className="mt-[5%] font-fraunces text-[clamp(15px,3.8cqw,28px)] text-[#514831]">A journey in photographs and notes.</p>
                                                {slideCount === 0 && <p className="mt-[6%] text-[clamp(12px,3cqw,22px)] text-[#514831]">No entries added for this day.</p>}
                                            </div>
                                            <p className="border-t-2 border-[#514831]/50 pt-[4%] font-mono text-[clamp(10px,2.4cqw,18px)] font-bold tracking-widest text-[#514831] uppercase">Photos / Notes / Memories</p>
                                        </div>
                                    ) : (
                                        <div className="relative flex h-full flex-col p-[8%]">
                                            <header className="flex items-center justify-between gap-2 border-b-[3px] border-[#29271f] pb-[4%] font-mono text-[clamp(10px,2.5cqw,18px)] font-bold tracking-widest uppercase">
                                                <span>Day {content.day} / Field notes</span>
                                                <span className="shrink-0 text-[#a33323]">{index} / {slideCount}</span>
                                            </header>
                                            <div className="min-h-0 flex-1 overflow-y-auto pt-[8%]">
                                                <p className="font-mono text-[clamp(10px,2.4cqw,18px)] font-bold tracking-[0.18em] text-[#514831] uppercase">From the journal</p>
                                                <h2 className="mt-[3%] font-fraunces text-[clamp(22px,6cqw,44px)] leading-tight font-black text-shadow-[1px_2px_0_#6d8b72]">Field notes</h2>
                                                <p className="mt-[6%] whitespace-pre-wrap break-words font-fraunces text-[clamp(14px,3.4cqw,26px)] leading-relaxed">{content.slides[index - 1].description}</p>
                                                {!!content.slides[index - 1].tips?.length && (
                                                    <section className="mt-[8%] border-t-2 border-[#514831]/50 pt-[5%]">
                                                        <h3 className="font-mono text-[clamp(11px,2.6cqw,19px)] font-bold tracking-widest text-[#a33323] uppercase">Travel tips</h3>
                                                        <ul className="mt-[4%] list-disc space-y-2 pl-[1.2em] text-[clamp(13px,3cqw,23px)] leading-snug">
                                                            {content.slides[index - 1].tips?.map((tip, tipIndex) => <li key={tipIndex} className="break-words">{tip}</li>)}
                                                        </ul>
                                                    </section>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {/* Back side of the paper */}
                                <div id={`back-${index}`} className={`${pageFace} [transform:rotateY(180deg)]`}>
                                    <div aria-hidden="true" className={pageTexture} />
                                    <div aria-hidden="true" className={pageBorder} />
                                    <div className="relative flex h-full flex-col gap-[4%] p-[8%]">
                                        <header className="shrink-0 border-b-[3px] border-[#29271f] pb-[4%]">
                                            <div className="flex items-center justify-between gap-2 font-mono text-[clamp(10px,2.5cqw,18px)] font-bold tracking-widest text-[#514831] uppercase">
                                                <span>Day {content.day} / Photo diary</span>
                                                <span className="shrink-0 text-[#a33323]">{index + 1} / {slideCount}</span>
                                            </div>
                                            {slide?.placeName && <h2 className="mt-[4%] break-words font-fraunces text-[clamp(22px,6cqw,44px)] leading-tight font-black">{slide.placeName}</h2>}
                                            {slide?.time && <p className="mt-[2%] font-mono text-[clamp(12px,3cqw,22px)] font-bold text-[#514831]">{slide.time}</p>}
                                        </header>
                                        <SlideImages images={slide?.photo ?? []} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>
            </section>
            <footer className="pointer-events-none absolute inset-x-[8%] bottom-[5%] flex items-center justify-between border-t border-[#fff3d6]/40 pt-[1%] font-mono text-[20px] font-bold tracking-[0.16em] text-[#fff3d6] uppercase">
                <span>Photos / Notes / Memories</span>
                <span>Day {String(content.day).padStart(2, "0")}</span>
            </footer>
        </AbsoluteFill>
    );
};

export default DayScene;
