import type IBlogUniquePlace from "../../../Interface/DataInterface/IBlogUniquePlace";

export const CLUSTER_RADIUS_KM = 50;
const EARTH_RADIUS_KM = 6371;

const distanceInKm = (a: IBlogUniquePlace, b: IBlogUniquePlace) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(b.latitude - a.latitude);
    const dLng = toRad(b.longitude - a.longitude);
    const h = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
};

export interface IGlobePlaceCluster {
    representative: IBlogUniquePlace;
    members: IBlogUniquePlace[];
    totalCount: number;
}

// Merges places that sit within CLUSTER_RADIUS_KM of each other into a single
// marker so overlapping pins remain clickable; the most-visited place leads.
export const clusterPlaces = (places: IBlogUniquePlace[]): IGlobePlaceCluster[] => {
    const clusters: IGlobePlaceCluster[] = [];
    for (const place of places) {
        const cluster = clusters.find((candidate) => distanceInKm(candidate.representative, place) <= CLUSTER_RADIUS_KM);
        if (!cluster) {
            clusters.push({ representative: place, members: [place], totalCount: place.count ?? 1 });
            continue;
        }
        cluster.members.push(place);
        cluster.totalCount += place.count ?? 1;
        if ((place.count ?? 1) > (cluster.representative.count ?? 1)) {
            cluster.representative = place;
        }
    }
    return clusters;
};
