import React from "react";
import type IHeader from "./IHeader";

const Header: React.FC<IHeader> = () => {
    const headerConfig: string[] = ["Overview"];
    return (
        <header className="border-b border-zinc-800">
            <nav aria-label="Place details" className="flex items-center gap-6">
                {headerConfig.map((item) => (
                    <div
                        key={item}
                        className="-mb-px border-b-2 border-[#333533] px-1 pb-3 text-sm font-semibold text-[#7f7f7f]"
                    >
                        <p>{item}</p>
                    </div>
                ))}
            </nav>
        </header>
    )
}

export default Header;