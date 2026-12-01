import React from "react";
import ReelContent from "./ReelContent/ReelContent";
import BlogContent from "./BlogContent/BlogContent";
import type IUserContentStack from "./IUserContentStack";
import { IoMdClose } from "react-icons/io";

const UserContentStack: React.FC<IUserContentStack> = ({ data, placeName, disabledReelIds, disabledBlogIds, setDisabledReelIds, setDisabledBlogIds }) => {
    const [expandedCard, setExpandedCard] = React.useState<string | null>(null);
    const previewId = React.useId();

    return (
        <section className="pointer-events-none relative z-10 -mt-[550px] flex w-full items-end gap-3 overflow-x-auto pt-[600px] pb-2">
            {data.map((user, index) => {
                const cards = user ? [
                    ...user.reelIds.map((id, itemIndex) => ({ type: "Reel", id, itemIndex })),
                    ...user.blogIds.map((id, itemIndex) => ({ type: "Blog", id, itemIndex })),
                ] : [];
                return (
                    <section key={index} className="relative h-[250px] w-[250px] shrink-0">
                        {user && (
                            <div className="pointer-events-auto absolute inset-x-1 bottom-2 max-h-[850px] overflow-y-auto">
                                {cards.map((card) => {
                                    const cardKey = `${user.userId}-${card.type}-${card.itemIndex}`;
                                    const isExpanded = expandedCard === cardKey;

                                    return (
                                        <section
                                            key={cardKey}
                                            className="relative -mt-1 first:mt-0 rounded-t-xl border border-zinc-700 border-t-violet-400 bg-zinc-900 shadow-md shadow-black/30"
                                        >
                                            <div className="flex items-center">
                                                <button
                                                    type="button"
                                                    disabled={card.type === "Blog" ? disabledBlogIds.includes(card.id.toString()) : disabledReelIds.includes(card.id.toString())}
                                                    aria-expanded={isExpanded}
                                                    aria-controls={isExpanded ? `${previewId}-${index}` : undefined}
                                                    onClick={() => setExpandedCard(isExpanded ? null : cardKey)}
                                                    className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-tl-xl px-3 py-2 text-left text-sm font-medium text-zinc-100 transition hover:bg-zinc-800 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-400 ${card.type === "Blog" ? disabledBlogIds.includes(card.id.toString()) ? "opacity-50 cursor-not-allowed" : "" : disabledReelIds.includes(card.id.toString()) ? "opacity-50 cursor-not-allowed" : ""}`}
                                                >
                                                    <span className="truncate">{card.type} : {card.id}</span>
                                                    <span aria-hidden="true" className="text-xs text-violet-300">
                                                        {isExpanded ? "-" : "+"}
                                                    </span>
                                                </button>
                                                {disabledBlogIds.includes(card.id.toString()) || disabledReelIds.includes(card.id.toString()) ? (
                                                    <button type="button" 
                                                        aria-label={`Enable ${card.type} ${card.id}`}
                                                        className="mr-2 flex text-center shrink-0 cursor-pointer items-center justify-center "
                                                        onClick={() => {
                                                            setExpandedCard(null);
                                                            if (card.type === "Blog") {
                                                                setDisabledBlogIds(prev => prev.filter(id => id !== card.id.toString()));
                                                            } else {
                                                                setDisabledReelIds(prev => prev.filter(id => id !== card.id.toString()));
                                                            }
                                                        }}
                                                    >
                                                        <IoMdClose className="text-xs mt-1 font-semibold text-[#e71d36]" aria-hidden="true" />
                                                    </button>
                                                ) : null}
                                                {!disabledBlogIds.includes(card.id.toString()) && !disabledReelIds.includes(card.id.toString()) && (
                                                    <button
                                                        type="button"
                                                        aria-label={`Disable ${card.type} ${card.id}`}
                                                        className="mr-2 flex text-center shrink-0 cursor-pointer items-center justify-center "
                                                        onClick={() => {
                                                            setExpandedCard(null);
                                                            if (card.type === "Blog") {
                                                                setDisabledBlogIds(prev => [...prev, card.id.toString()]);
                                                            } else {
                                                                setDisabledReelIds(prev => [...prev, card.id.toString()]);
                                                            }
                                                        }}
                                                    >
                                                        <IoMdClose className="text-xs mt-1 font-semibold text-[#e71d36]" aria-hidden="true" />
                                                    </button>
                                                )}
                                            </div>
                                            {isExpanded && (
                                                <div
                                                    id={`${previewId}-${index}`}
                                                    className="max-h-[400px] overflow-y-auto"
                                                >
                                                    {card.type === "Blog"
                                                        ? <BlogContent id={card.id.toString()} />
                                                        : <ReelContent reelId={card.id.toString()} placeName={placeName} />}
                                                </div>
                                            )}
                                        </section>
                                    );
                                })}
                                {cards.length === 0 && (
                                    <p className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3 text-sm text-zinc-400">
                                        No content yet.
                                    </p>
                                )}
                            </div>
                        )}
                    </section>
                );
            })}
        </section>
    );
};

export default UserContentStack;
