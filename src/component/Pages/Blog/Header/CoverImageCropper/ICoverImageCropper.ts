export default interface CoverImageCropperProps {
    image: string;
    aspect: number;
    onApply: (image: Blob) => void;
    onCancel: () => void;
}