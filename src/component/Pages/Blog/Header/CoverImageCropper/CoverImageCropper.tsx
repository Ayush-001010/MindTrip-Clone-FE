import React, { useEffect, useRef, useState } from "react";
import { ConfigProvider, Modal, theme } from "antd";
import Cropper from "react-easy-crop";
import type { Area, Point } from "react-easy-crop";
import { MdOutlineZoomIn, MdOutlineZoomOut } from "react-icons/md";
import type CoverImageCropperProps from "./ICoverImageCropper";

const modalTheme = {
    algorithm: theme.darkAlgorithm,
    token: {
        colorPrimary: "#8b5cf6",
        colorBgElevated: "#18181b",
        colorBorder: "#3f3f46",
        borderRadiusLG: 16,
    },
    components: {
        Modal: {
            contentBg: "#18181b",
            headerBg: "#18181b",
            titleColor: "#f4f4f5",
        },
    },
};

const CoverImageCropper: React.FC<CoverImageCropperProps> = ({ image, aspect, onApply, onCancel }) => {
    const mountedRef = useRef(true);
    const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [cropArea, setCropArea] = useState<Area | null>(null);
    const [error, setError] = useState("");
    const [isApplying, setIsApplying] = useState(false);

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    const applyCrop = async () => {
        if (!cropArea || isApplying) return;
        setIsApplying(true);
        setError("");
        try {
            const source = new Image();
            source.src = image;
            await source.decode();
            const canvas = document.createElement("canvas");
            canvas.width = cropArea.width;
            canvas.height = cropArea.height;
            const context = canvas.getContext("2d");
            if (!context || !canvas.width || !canvas.height) {
                throw new Error("Image cropping is unavailable.");
            }
            context.drawImage(
                source, cropArea.x, cropArea.y, cropArea.width, cropArea.height,
                0, 0, canvas.width, canvas.height
            );
            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob((result) => {
                    if (result) resolve(result);
                    else reject(new Error("Could not create cropped image."));
                }, "image/png");
            });
            if (mountedRef.current) onApply(blob);
        } catch {
            if (mountedRef.current) setError("Could not crop this image. Please try another image.");
        } finally {
            if (mountedRef.current) setIsApplying(false);
        }
    };

    const modal = (
        <Modal
            title={<span className="sr-only">Crop cover image</span>}
            open
            onCancel={onCancel}
            closable={false}
            mask={{ closable: !isApplying }}
            keyboard={!isApplying}
            centered
            width={620}
            classNames={{ container: "border border-zinc-700 shadow-2xl shadow-black/50", header: "sr-only" }}
            footer={null}
        >
            <div className="p-3 sm:p-4">
                <div className="relative h-52 w-full overflow-hidden rounded-lg bg-zinc-950 sm:h-80">
                    <Cropper
                        image={image}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspect}
                        objectFit="cover"
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={(_, pixels) => setCropArea(pixels)}
                        mediaProps={{ onError: () => setError("Could not load this image. Please choose another image.") }}
                        cropperProps={{ tabIndex: 0, "aria-label": "Use arrow keys to reposition the image" }}
                    />
                </div>
                {error && <p role="alert" className="mb-0 mt-3 text-sm text-red-400">{error}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            aria-label="Zoom out"
                            disabled={zoom <= 1 || isApplying}
                            onClick={() => setZoom((value) => Math.max(1, Number((value - 0.1).toFixed(2))))}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:text-zinc-600"
                        >
                            <MdOutlineZoomOut aria-hidden="true" className="text-xl" />
                        </button>
                        <button
                            type="button"
                            aria-label="Zoom in"
                            disabled={zoom >= 3 || isApplying}
                            onClick={() => setZoom((value) => Math.min(3, Number((value + 0.1).toFixed(2))))}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:text-zinc-600"
                        >
                            <MdOutlineZoomIn aria-hidden="true" className="text-xl" />
                        </button>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isApplying}
                            className="rounded-lg border cursor-pointer border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => void applyCrop()}
                            disabled={!cropArea || isApplying}
                            className="rounded-lg bg-[#595959] px-4 py-2.5 text-sm font-semibold text-[#f2f2f2] cursor-pointer transition hover:bg-[#6b6b6b] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:active:scale-100"
                        >
                            {isApplying ? "Applying..." : "Apply"}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );

    return <ConfigProvider theme={modalTheme}>{modal}</ConfigProvider>;
};

export default CoverImageCropper;
