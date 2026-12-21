import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BsCheck2, BsCopy } from "react-icons/bs";
import { FaShareAlt } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import type IShareBox from "./IShareBox";
import { useItineraryChatContext } from "../../../ItineraryChat";
import { useSelector } from "react-redux";

type ShareMember = {
    userId: string;
    userName: string;
    userEmail: string;
};

// Replace these demo responses with the itinerary sharing API.
const demoShareApi = {
    fetchMembers: async (): Promise<ShareMember[]> => [
        { userId: "demo-1", userName: "Alex Morgan", userEmail: "alex@example.com" },
        { userId: "demo-2", userName: "Sam Lee", userEmail: "sam@example.com" },
    ],
    createInviteURL: async (): Promise<string> => "https://example.invalid/itinerary/invite/demo",
};

const ShareBox: React.FC<IShareBox> = () => {
    const reduceMotion = useReducedMotion();
    const [isOpen, setIsOpen] = useState(true);
    const [members, setMembers] = useState<ShareMember[]>([]);
    const [isLoadingMembers, setIsLoadingMembers] = useState(true);
    const [membersError, setMembersError] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [inviteURL, setInviteURL] = useState("");
    const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
    const [error, setError] = useState("");
    const { genrateItineraryInvitationLink , itineraryId } = useItineraryChatContext();
    const {userName} = useSelector((state: any) => state.userDetails); 
    

    useEffect(() => {
        let active = true;
        demoShareApi.fetchMembers()
            .then((result) => {
                if (active) setMembers(result);
            })
            .catch(() => {
                if (active) setMembersError("Could not load members. Please try again later.");
            })
            .finally(() => {
                if (active) setIsLoadingMembers(false);
            });
        return () => { active = false; };
    }, []);

    const generateInvite = async () => {
        setIsGenerating(true);
        setError("");
        setInviteURL("");
        setCopyStatus("idle");
        try {
            if(!itineraryId) return;
            setInviteURL(await genrateItineraryInvitationLink(itineraryId.toString(), userName));
        } catch {
            setError("Could not generate an invite link. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const copyInvite = async () => {
        try {
            await navigator.clipboard.writeText(inviteURL);
            setCopyStatus("copied");
        } catch {
            setCopyStatus("error");
        }
    };

    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label="Open share box"
                className="absolute right-18 top-4 z-10 flex cursor-pointer items-center rounded-full bg-[#bde0fe] p-2 text-[#003049] shadow-lg shadow-black/30 transition hover:bg-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 active:scale-95"
            >
                <FaShareAlt size={16} aria-hidden="true" />
            </button>
        );
    }

    return (
        <motion.aside
            initial={reduceMotion ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            aria-labelledby="share-box-title"
            className="absolute right-3 top-16 z-20 flex max-h-[min(420px,calc(100%-5rem))] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 shadow-xl shadow-black/40 backdrop-blur-md sm:right-4 sm:w-[min(360px,calc(100%-2rem))]"
        >
            <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                        Your itinerary
                    </p>
                    <h2 id="share-box-title" className="mt-0.5 text-sm font-semibold text-zinc-100">
                        Share with others
                    </h2>
                </div>
                <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close share box"
                    className="cursor-pointer rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 active:scale-95"
                >
                    <IoMdClose size={18} aria-hidden="true" />
                </button>
            </header>

            <div className="min-h-0 overflow-y-auto p-4">
                <p className="text-xs leading-5 text-zinc-400">
                    Demo only: the link and members below are examples, not real invitations.
                </p>
                <button
                    type="button"
                    onClick={generateInvite}
                    disabled={isGenerating}
                    className="mt-3 w-full cursor-pointer rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                >
                    {isGenerating ? "Generating..." : "Generate demo invite link"}
                </button>
                {inviteURL && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 p-2">
                        <label htmlFor="itinerary-invite-url" className="sr-only">Demo invite link</label>
                        <input
                            id="itinerary-invite-url"
                            value={inviteURL}
                            readOnly
                            className="min-w-0 flex-1 bg-transparent px-1 text-xs text-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                        />
                        <button
                            type="button"
                            onClick={copyInvite}
                            className="flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 active:scale-95"
                        >
                            {copyStatus === "copied" ? <BsCheck2 aria-hidden="true" /> : <BsCopy aria-hidden="true" />}
                            {copyStatus === "copied" ? "Copied" : "Copy"}
                        </button>
                    </div>
                )}
                {copyStatus === "error" && (
                    <p role="alert" className="mt-2 text-xs text-zinc-200">
                        Could not copy the link. Select it above to copy manually.
                    </p>
                )}
                {copyStatus === "copied" && (
                    <p role="status" className="sr-only">Demo invite link copied.</p>
                )}
                {error && <p role="alert" className="mt-2 text-xs text-zinc-200">{error}</p>}

                <section className="mt-5 border-t border-zinc-800 pt-4" aria-labelledby="share-members-title">
                    <h3 id="share-members-title" className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Example members
                    </h3>
                    {isLoadingMembers ? (
                        <p className="mt-3 text-xs text-zinc-400">Loading members...</p>
                    ) : membersError ? (
                        <p role="alert" className="mt-3 text-xs text-zinc-200">{membersError}</p>
                    ) : members.length === 0 ? (
                        <p className="mt-3 text-xs text-zinc-400">No members to show.</p>
                    ) : (
                        <ul className="mt-2 space-y-1">
                            {members.map((member) => (
                                <li key={member.userId} className="flex items-center gap-3 rounded-lg px-2 py-2">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15 text-xs font-semibold text-sky-300" aria-hidden="true">
                                        {member.userName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-zinc-100">{member.userName}</p>
                                        <p className="truncate text-xs text-zinc-400">{member.userEmail}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </motion.aside>
    );
};

export default ShareBox;
