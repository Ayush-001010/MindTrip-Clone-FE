import React from "react";
import type IPlaceBox from "./IPlaceBox";
import { Drawer } from "antd";
import PhotoGallery from "./PhotoGallery/PhotoGallery";
import Sections from "./Sections/Sections";

const PlaceBox: React.FC<IPlaceBox> = ({ data }) => {
    return (
        <Drawer
            title={null}
            width="min(600px, 100vw)"
            className="bg-zinc-950!"
            classNames={{
                body: "overflow-x-hidden! bg-zinc-950! p-0!",
                header: "absolute top-3 left-3 z-10 border-0! p-0!",
                close: "rounded-full! bg-zinc-900/80! text-zinc-300! transition! hover:bg-zinc-800! hover:text-white! focus-visible:outline-none! focus-visible:ring-2! focus-visible:ring-violet-400!",
            }}
            placement="right"
            closable={true}
            onClose={() => {}}
            open={true}
        >
            <div className="px-4 pt-4 sm:px-6 sm:pt-6">
                <PhotoGallery key={data.placeName} placeName={data.placeName} />
            </div>
            <Sections data={data} />
        </Drawer>
    )
}

export default PlaceBox;
    