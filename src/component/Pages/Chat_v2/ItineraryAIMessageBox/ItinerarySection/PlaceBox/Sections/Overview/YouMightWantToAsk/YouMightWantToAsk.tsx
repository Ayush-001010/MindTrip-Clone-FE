import React, { useEffect, useState } from "react";
import { BsQuestionCircle } from "react-icons/bs";
import { useSelector } from "react-redux";
import useItineraryAction from "../../../../../../../../../CustomHooks/useItineraryAction";
import type Store from "../../../../../../../../../Redux/Store";
import { useItineraryChatContext } from "../../../../../../ItineraryChat";

const YouMightWantToAsk: React.FC<{ placeName: string; questions: string[] }> = ({ placeName, questions }) => {
    const { questionAsked } = useItineraryAction();
    const { isLoading } = useItineraryChatContext();
    const userID = useSelector((state: ReturnType<typeof Store.getState>) => state.userDetails.userID);
    const [youMightWantToAsk, setYouMightWantToAsk] = useState<{
        question: string,
        answer: string,
        isAlreadyAsked: boolean
    }[]>([]);
    const [question, setQuestion] = useState("");

    const handleSendQuestion = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const message = {
            userMessage: question.trim(),
            placeName
        }
        if (!message || !userID || isLoading) return;
        questionAsked(placeName, question);
        setQuestion("");
    };

    const handleQuestionAsked = async (question: string) => {
        const response = await questionAsked(placeName, question);
        console.log(response);
        setYouMightWantToAsk(prev => prev.map(item => {
            if (item.question === question) {
                return {
                    ...item,
                    answer: response || "",
                    isAlreadyAsked: true
                }
            }
            return item;
        }));
    };

    useEffect(() => {
        if (questions && questions.length > 0) {
            setYouMightWantToAsk(questions.map(item => {
                return {
                    answer: "",
                    question: item,
                    isAlreadyAsked: false
                }
            }));
        }
    }, [questions])

    return (
        <section className="clear-both mt-6 border-t border-zinc-800 pt-5">
            <div className="mb-3 flex items-center gap-2">
                <BsQuestionCircle className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">You Want to Ask</h3>
            </div>
            {youMightWantToAsk.map((questionItem, index) => (
                <div key={index}>
                    <button
                        type="button"
                        onClick={() => handleQuestionAsked(questionItem.question)}
                        className="mb-2 flex w-full cursor-pointer flex-col items-start gap-2 rounded-xl px-3 py-2 text-left text-sm text-zinc-200 transition-colors hover:bg-zinc-800/70 hover:text-[#f8f9fa] hover:font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50"
                    >
                        <span className="flex items-start gap-2">
                            <span className="shrink-0 font-semibold text-[#fff]">Q)</span>
                            <span>{questionItem.question}</span>
                        </span>
                    </button>
                    {questionItem.isAlreadyAsked && (
                        <div className="flex items-start gap-2 pb-2 pl-6">
                            <span
                                aria-hidden="true"
                                className="mt-1 h-12 w-6 shrink-0 rounded-bl-lg border-b border-l border-zinc-500/70"
                            />
                            <p className="min-w-0 pt-10 text-sm leading-6 text-zinc-300">
                                {questionItem.answer}
                            </p>
                        </div>
                    )}
                </div>
            ))}
            <form className="relative mt-4" onSubmit={handleSendQuestion}>
                <textarea
                    aria-label="Ask a question"
                    placeholder="Ask a question..."
                    rows={3}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    className="w-full resize-y rounded-xl border border-zinc-700 bg-zinc-900/60 px-4 pb-14 pt-3 text-sm leading-6 text-zinc-100 placeholder:text-zinc-500 transition-colors hover:border-zinc-500 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/40"
                />
                <button
                    type="submit"
                    disabled={!question.trim() || !userID || isLoading}
                    className="absolute bottom-3 right-3 rounded-lg bg-violet-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                >
                    Send
                </button>
            </form>
        </section>
    );
};

export default YouMightWantToAsk;
