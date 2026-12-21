import React, { useState } from "react";
import type ISections from "./ISections";
import Header from "./Header/Header";
import Overview from "./Overview/Overview";

const Sections: React.FC<ISections> = ({ data }) => {
    const [activeTab, setActiveTab] = useState<"Overview">("Overview");
    return (
        <section className="w-full px-4 py-5 sm:px-6 sm:py-6">
            <Header setHeader={setActiveTab} />
            {activeTab === "Overview" && (
                <Overview />
            )}
        </section>
    )
}

export default Sections;