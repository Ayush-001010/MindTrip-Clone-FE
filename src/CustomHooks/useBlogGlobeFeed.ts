import APIService from "../Services/APIService";
import type IBlogUniquePlace from "../Interface/DataInterface/IBlogUniquePlace";

const useBlogGlobeFeed = () => {
    const getUniquePlaces = async () => {
        const apiServiceInstance = new APIService();
        const res = await apiServiceInstance.getRequest<IBlogUniquePlace[]>("/blog-globe-feed/unique-places");
        if (!res.success || !res.data) return null;

        return res.data;
    }

    return { getUniquePlaces };
};

export default useBlogGlobeFeed;