import { useSelector } from "react-redux";
import type IBlogData from "../Interface/DataInterface/IBlogData";
import type IFetchBlogFilter from "../Interface/DataInterface/IFetchBlogFilter";
import type IFetchBlogResult from "../Interface/DataInterface/IFetchBlogResult";
import APIService from "../Services/APIService";
import type IUserInterface from "../Interface/DataInterface/IUserDetails";
import type { IPhotoOrVideoBlogVideo, IThumbnailBlogVideo } from "../component/Pages/BlogVideoCreation/BlogVideoCreation";

import type { IGenerateVideoResponse } from "../component/Pages/BlogVideoCreation/Reel/IStoryboard";
import type { IBlogWorkData } from "../Interface/DataInterface/IBlogData";
import axios from "axios";
import type { IPlaceOption } from "../component/Common/Card/ActivityCard/ActivityPlaceName/ActivityPlaceName";

export interface IGenerateVideoPayload {
    blogId: string;
    photosOrVideos: IPhotoOrVideoBlogVideo[];
    thumbnails: IThumbnailBlogVideo[];
}

const API_HIT_DELAY_MS = 1000;
const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));


const useBlogAction = () => {
    const {  userID } = useSelector((state: any) => state.userDetails as IUserInterface);
    
    const getMetaData = async () => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest("/common/getMetaDataForBlog");
        return response;
    };

    const saveBlog = async (blogData: IBlogData, profileName: string, profileIcon: string, images: File[], metaData: string[], draft = false) => {
        const apiInstance = new APIService();
        const profileImages: string[] = [];
        for (const file of images) {
            if(typeof file === "string" && (file as string).includes("Blog/")) {
                profileImages.push(file as string);
                continue;
            }
            let { name: fileName = "", type: fileType = "" } = file;
            fileName = "Blog/" + fileName
            const fileUploadResponse = await apiInstance.postRequest("/common/getUploadedFileURL", {
                contentType:fileType,
                key:fileName,
            });
            profileImages.push(fileName);
            if(fileUploadResponse.success) {
                const url = fileUploadResponse.data as string;
                await delay(API_HIT_DELAY_MS);
                await apiInstance.uploadFileToS3(url, file, fileType);
            }
        }
        blogData.profileImages = profileImages;
        blogData.profileTitle = profileName;
        blogData.profileIcon = profileIcon;
        blogData.metaData = metaData;
        await Promise.all(blogData.activities.map(async (activity) => {
            const imageURLs: string[] = [];
            // Perform any asynchronous operations for each activity if needed
            await Promise.all(activity.images.map(async (image : any) => {
                // Perform any asynchronous operations for each image if needed
                let { name: fileName = "", type: fileType = "" } = image;
                if( typeof image === "string" && (image as string).includes("Blog/")) {
                    //  Take substring after "Blog/" if needed
                    fileName = (image as string).substring((image as string).indexOf("Blog/"));
                    imageURLs.push(fileName);
                    activity.images = fileName;
                    return;
                }
                fileName = "Blog/" + fileName;
                const fileUploadResponse = await apiInstance.postRequest("/common/getUploadedFileURL", {
                    contentType: fileType,
                    key: fileName,
                });
                imageURLs.push(fileName);
                if (fileUploadResponse.success) {
                    const url = fileUploadResponse.data as string;
                    await apiInstance.uploadFileToS3(url, image, fileType);
                }
            }));
            activity.images = imageURLs;

            await Promise.all(activity.sideActivities.map(async (sideActivity) => {
                // Perform any asynchronous operations for each side activity if needed

                const sideImageURLs: string[] = [];
                await Promise.all(sideActivity.images.map(async (image : any) => {
                    // Perform any asynchronous operations for each image of the side activity if needed
                    let { name: fileName = "", type: fileType = "" } = image;
                    fileName = "Blog/" + fileName;
                    const fileUploadResponse = await apiInstance.postRequest("/common/getUploadedFileURL", {
                        contentType: fileType,
                        key: fileName,
                    });
                    sideImageURLs.push(fileName);
                    if (fileUploadResponse.success) {
                        const url = fileUploadResponse.data as string;
                        await apiInstance.uploadFileToS3(url, image, fileType);
                    }
                }));
                sideActivity.images = sideImageURLs;
            }));
        }));

        const saveResponse = await apiInstance.postRequest("/blog/create", {blogData , userID, isDraft: draft });
        return saveResponse;
    };
    
    const getTopFiveBlogs = async () => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest("/blog/top-five");
        return response;
    };

    const getProfileAndTitle = async (key: string) => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<{ profile: string; title: string }[]>(
            "/blog/profile-and-title",
            { key }
        );
        return response.success && response.data ? response.data : [];
    };

    const searchMetaData = async (key: string) => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<{ value: string }[]>(
            "/blog/fetchMetaData",
            { key }
        );
        return response.success && response.data ? response.data : [];
    };

    const fetchBlogs = async (_: IFetchBlogFilter) => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<IFetchBlogResult>("/blog/fetch", {
            "userId" : userID?.toString() || ""
        });
        return response;
    };

    const fetchBlogById = async (blogId: string) => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<IBlogData>(`/blog/fetch/${blogId}`);
        return response;
    };

    const getBlogPlaces = async (blogId: string) => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<string[]>(`/blog/activity-name`,{
            blogId
        });
        return response.success && response.data ? response.data : [];
    };

    const genrateVideo = async ({ blogId, photosOrVideos, thumbnails }: IGenerateVideoPayload) => {
        const apiInstance = new APIService();
        const formData = new FormData();
        formData.append("blogId", blogId);

        // Files go under "photos" / "videos"; metadata is sent as JSON in the same order as the files.
        const photos = photosOrVideos.filter((item) => item.file?.type.startsWith("image/"));
        const videos = photosOrVideos.filter((item) => item.file?.type.startsWith("video/"));
        const toMeta = ({ duration, description, where }: IPhotoOrVideoBlogVideo) => ({ duration, description, where });

        photos.forEach((item) => formData.append("photos", item.file as File));
        videos.forEach((item) => formData.append("videos", item.file as File));
        formData.append("photosMeta", JSON.stringify(photos.map(toMeta)));
        formData.append("videosMeta", JSON.stringify(videos.map(toMeta)));
        formData.append("thumbnails", JSON.stringify(thumbnails));

        // The backend returns the result at the top level rather than under `data`.
        const response = await apiInstance.postRequest<unknown>("/blogVideoGenration/genrate", formData);
        return response as unknown as Partial<IGenerateVideoResponse> & { success: boolean; error?: string };
    };

    const fetchUserBlogWork = async () : Promise<{success:boolean; data?: IBlogWorkData[]}> => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<IBlogWorkData[]>("blog/work-by-user", {
            userId: userID?.toString() || ""
        });
        return response.success && response.data ? { success: true, data: response.data } : { success: false };
    };

    const createBlogWork = async () : Promise<{success:boolean; data?: number}> => {
        const apiInstance = new APIService();
        const response = await apiInstance.getRequest<number>("/blog/in-progress", {
            userId: userID?.toString() || ""
        });
        return response.success && response.data ? { success: true, data: response.data } : { success: false };
    };

    const searchPlaceName = async (placeName: string) => {
        const response = await axios.get(`https://api.maptiler.com/geocoding/${placeName}.json?key=gvBWK8FAy2ynzJcqqJV7&limit=10`);
        const {features} = response.data;
        const options: IPlaceOption[] = [];

        features.forEach((feature: any) => {
            options.push({
                place_name: feature.place_name,
                longitude: feature.geometry.coordinates[0],
                latitude: feature.geometry.coordinates[1],
            });
        });
        
        return options;
    };
    
    return { getMetaData, saveBlog, getTopFiveBlogs, getProfileAndTitle, searchMetaData, fetchBlogs, fetchBlogById, getBlogPlaces, genrateVideo, fetchUserBlogWork, createBlogWork, searchPlaceName };
}

export default useBlogAction;