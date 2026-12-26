import React from "react";
import type ISections from "./ISections";
import Overview from "./Overview/Overview";

const Sections: React.FC<ISections> = ({ data }) => {
    return (
        <section className="w-full px-4 py-5 sm:px-6 sm:py-6">
            <Overview data={data} />
        </section>
    )
}

export default Sections;