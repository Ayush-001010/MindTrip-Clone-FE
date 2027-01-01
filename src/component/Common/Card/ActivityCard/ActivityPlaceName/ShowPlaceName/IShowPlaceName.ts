export default interface IShowPlaceName {
    placeName: string;
    longitude: number;
    latitude: number;
    editHandler: () => void;
}