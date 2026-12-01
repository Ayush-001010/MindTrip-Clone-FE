import React, { useMemo, useState } from "react";
import type IGlobe from "./IGlobe";
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from "react";
import * as THREE from 'three';
import ThreeGlobe from 'three-globe';
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Html } from "@react-three/drei";
import { CiLocationOn } from "react-icons/ci";
import { FaLocationDot } from "react-icons/fa6";
import type IBlogUniquePlace from "../../../Interface/DataInterface/IBlogUniquePlace";
import { clusterPlaces } from "./clusterPlaces";

const GLOBE_SCALE = 0.02;

const FocusBlogPlace: React.FC<{ globe: ThreeGlobe; latitude?: number; longitude?: number }> = ({ globe, latitude, longitude }) => {
    const camera = useThree((state) => state.camera);

    useEffect(() => {
        if (latitude === undefined || longitude === undefined) return;
        const { x, y, z } = globe.getCoords(latitude, longitude);
        camera.position.set(x, y, z).normalize().multiplyScalar(6);
        camera.lookAt(0, 0, 0);
    }, [camera, globe, latitude, longitude]);

    return null;
};

const BlogGlobePlaces: React.FC<{ globe: ThreeGlobe; places: IBlogUniquePlace[] }> = ({ globe, places }) => {
    useEffect(() => {
        const points = places.map((place) => ({ lat: place.latitude, lng: place.longitude }));
        const arcs = points.slice(1).flatMap((point, index) => {
            const previous = points[index];
            return previous.lat === point.lat && previous.lng === point.lng ? [] : [{
                startLat: previous.lat,
                startLng: previous.lng,
                endLat: point.lat,
                endLng: point.lng,
            }];
        });

        globe
            .pointColor(() => "#06b6d4")
            .pointAltitude(0.015)
            .pointRadius(1.8)
            .pointsData(points)
            .ringColor(() => (t: number) => `rgba(6,182,212,${1 - t})`)
            .ringMaxRadius(4)
            .ringPropagationSpeed(2)
            .ringRepeatPeriod(1800)
            .ringsData(points)
            .arcColor(() => ["#06b6d4", "#2563eb"])
            .arcStroke(0.2)
            .arcsData(arcs);
    }, [globe, places]);

    return null;
};

const GlobeLayers: React.FC<{ globe: ThreeGlobe }> = ({ globe }) => {
    useEffect(() => {
        let cancelled = false;
        globe
            .showAtmosphere(true)
            .atmosphereColor('#3a228a')
            .atmosphereAltitude(0.25)
            .hexPolygonResolution(3)
            .hexPolygonMargin(0.7)
            .hexPolygonAltitude(0.008)
            .hexPolygonColor(() => 'rgba(255,255,255,0.7)')
            .arcsData([])
            .arcColor('color')
            .arcAltitude(0.3)
            .arcStroke(0.5)
            .arcDashLength(0.9)
            .arcDashGap(4)
            .arcDashAnimateTime(2000)
            .pointsData([])
            .pointColor(() => '#f97316')
            .pointAltitude(0.01)
            .pointRadius(0.8)
            .ringsData([])
            .ringColor(() => (t: number) => `rgba(249,115,22,${1 - t})`)
            .ringMaxRadius(5)
            .ringPropagationSpeed(3)
            .ringRepeatPeriod(1500);

        const material = globe.globeMaterial() as THREE.MeshPhongMaterial;
        material.color = new THREE.Color('#062056');
        material.emissive = new THREE.Color('#062056');
        material.emissiveIntensity = 0.1;
        material.shininess = 0.9;

        fetch('/countries.geojson').then((res) => res.json()).then((countries) => {
            if (cancelled) return;
            globe.hexPolygonsData(countries.features);
        });

        return () => {
            cancelled = true;
        };
    }, [globe]);

    return (
        <group scale={GLOBE_SCALE}>
            <primitive object={globe} />
        </group>
    );
};

const Globe: React.FC<IGlobe> = ({ places, type , selectedPlace, onSelectPlace}) => {
    const globe = useMemo(() => new ThreeGlobe(), []);
    const [autoRotate, setAutoRotate] = useState(true);
    const placeClusters = useMemo(() => (type === "place" ? clusterPlaces(places) : []), [places, type]);

    useEffect(() => {
        if (type === "place" && placeClusters.length > 0) {
            globe.pointsData(placeClusters.map(({ representative }) => ({
                lat: representative.latitude,
                lng: representative.longitude,
                size: 0.5,
                icon: type === "place" ? CiLocationOn : undefined
            })));
        }
    }, [globe, placeClusters, type]);
    return (
        <section className={`relative w-full overflow-hidden transition-all duration-1000 transition-ease ${type === "blog" ? "h-full min-h-0" : `${selectedPlace ? "h-[100px]" : "h-[calc(100vh-56px)] min-h-[420px] sm:min-h-[500px]"}`}`}>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.12),transparent_65%)]" />
            {!selectedPlace && (
            <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full border border-zinc-800 bg-zinc-900/80 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 shadow-md shadow-black/30 backdrop-blur">
                Drag to rotate · Scroll to zoom
            </p>
            )}
            <Canvas
                onPointerDown={() => setAutoRotate(false)}
                className="cursor-grab active:cursor-grabbing" camera={{ position: [0, 0, 6], fov: 45 }}>
                <ambientLight color="#38bdf8" intensity={0.6} />
                <directionalLight color="#ffffff" position={[-4, 3, 5]} intensity={1.2} />
                <primitive object={new THREE.PointLight(new THREE.Color('#a78bfa'), 20)} position={[-4, 2, 4]} />
                <GlobeLayers globe={globe} />
                {type === "blog" && (
                    <>
                        <FocusBlogPlace globe={globe} latitude={places[0]?.latitude} longitude={places[0]?.longitude} />
                        <BlogGlobePlaces globe={globe} places={places} />
                    </>
                )}
                {type === "place" && placeClusters.map(({ representative: place, members }) => {
                    const { x, y, z } = globe.getCoords(place.latitude, place.longitude, 0.02);
                    return (
                        <Html
                            key={`${place.placeName}-${place.latitude}-${place.longitude}`}
                            position={[x * GLOBE_SCALE, y * GLOBE_SCALE, z * GLOBE_SCALE]}
                            center
                            occlude
                            zIndexRange={[100, 0]}
                        >
                            <div className="group relative flex flex-col items-center">
                                <button
                                    type="button"
                                    onClick={() => onSelectPlace([place])}
                                    aria-label={members.length > 1 ? `${place.placeName} and ${members.length - 1} nearby ${members.length === 2 ? "place" : "places"}` : place.placeName}
                                    className={`relative flex  ${selectedPlace ? "h-4 w-4" : "h-10 w-10"} cursor-pointer items-center justify-center rounded-full bg-[#000814] ${(!selectedPlace || !selectedPlace.find(p => p.placeName === place.placeName)) ? "text-[#ffd60a]  border border-[#ffc300]/70" : "text-[#6c757d] border border-[#6c757d]"} shadow-lg shadow-black/50 transition duration-200 hover:scale-110 hover:border-[#ffd60a] hover:bg-[#003566] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd60a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#000814] active:scale-95 motion-reduce:transition-none`}
                                >
                                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#ffc300]/20 motion-reduce:animate-none" />
                                    <FaLocationDot aria-hidden="true" className="relative" size={selectedPlace ? 8 : 20} />
                                </button>
                            </div>
                        </Html>
                    );
                })}
                <OrbitControls
                    enablePan={false}
                    minDistance={3}
                    maxDistance={10}
                    autoRotate={autoRotate}
                    autoRotateSpeed={0.8}
                />
            </Canvas>
        </section>
    );
};

export default Globe;