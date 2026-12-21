import React from "react";
import type IConversationBox from "./IConversationBox";
import { FaRegUser } from "react-icons/fa6";
import { RiRobot2Line } from "react-icons/ri";
import { useItineraryChatContext } from "../../../ItineraryChat";
import { motion, useReducedMotion } from "framer-motion";

const ConversationBox: React.FC<IConversationBox> = () => {
    const { itineraryMessages } = useItineraryChatContext();
    const reduceMotion = useReducedMotion();

    const latestDestination = [...itineraryMessages]
        .reverse()
        .find((message) => message.agentMessage?.destination)?.agentMessage?.destination;

    return (
        <motion.aside
            initial={reduceMotion ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute left-3 top-3 z-10 flex h-[min(420px,calc(100%-1.5rem))] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 shadow-xl shadow-black/40 backdrop-blur-md sm:left-4 sm:top-4 sm:h-[min(380px,calc(100%-2rem))] sm:w-[min(360px,calc(100%-2rem))]"
        >
            <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                        Your itinerary
                    </p>
                    <h2 className="mt-0.5 text-sm font-semibold text-zinc-100">
                        Conversation
                    </h2>
                </div>
                {latestDestination && (
                    <span className="max-w-32 truncate rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 text-[10px] font-medium text-sky-200">
                        {latestDestination.placeName}
                    </span>
                )}
            </header>

            <section
                className="min-h-0 flex-1 overflow-y-auto px-3 py-3"
                aria-label="Itinerary conversation"
            >
                {itineraryMessages.length === 0 ? (
                    <div className="flex h-full items-center justify-center px-6 text-center">
                        <p className="text-sm text-zinc-500">
                            Your itinerary conversation will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {itineraryMessages.map((message, index) => (
                            <article
                                key={`${message.userMessage}-${index}`}
                                className="flex flex-col gap-2"
                            >
                                {message.userMessage && (
                                    <motion.div
                                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.25, ease: "easeOut" }}
                                        className="ml-7 flex items-start justify-end gap-2"
                                    >
                                        <p className="max-w-[85%] rounded-xl rounded-tr-sm border border-zinc-700/70 bg-zinc-800 px-3 py-2 text-sm leading-5 text-zinc-100 shadow-sm shadow-black/20">
                                            {message.userMessage}
                                        </p>
                                        <span
                                            className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-300"
                                            aria-hidden="true"
                                        >
                                            <FaRegUser size={11} />
                                        </span>
                                    </motion.div>
                                )}

                                {message.agentMessage && (
                                    <motion.div
                                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.25, ease: "easeOut" }}
                                        className="mr-7 flex items-start gap-2"
                                    >
                                        <span
                                            className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-sky-300"
                                            aria-hidden="true"
                                        >
                                            <RiRobot2Line size={13} />
                                        </span>
                                        <div className="min-w-0 flex-1 rounded-xl rounded-tl-sm border border-zinc-800 bg-zinc-900/80 px-3 py-2.5 shadow-sm shadow-black/20">
                                            {message.agentMessage.destination?.placeName && (
                                                <p className="mb-1 text-xs font-semibold text-sky-300">
                                                    {message.agentMessage.destination.placeName}
                                                </p>
                                            )}
                                            {message.agentMessage.message && (
                                                <p className="text-sm leading-5 text-zinc-200">
                                                    {message.agentMessage.message}
                                                </p>
                                            )}
                                            {message.agentMessage.destination?.overview && (
                                                <p className="mt-2 border-t border-zinc-800 pt-2 text-xs leading-5 text-zinc-400">
                                                    {message.agentMessage.destination.overview}
                                                </p>
                                            )}
                                            {message.agentMessage.followUpQuestions && (
                                                <p className="mt-2 rounded-lg bg-sky-500/10 px-2.5 py-2 text-xs leading-5 text-sky-200">
                                                    {message.agentMessage.followUpQuestions}
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </motion.aside>
    );
};

export default ConversationBox;