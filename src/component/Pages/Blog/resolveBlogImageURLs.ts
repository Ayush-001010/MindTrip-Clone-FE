type GetImage = (key: string) => Promise<{ success: boolean; data?: string }>;

export const resolveBlogImageURLs = async (imageKeys: string[], getImage: GetImage): Promise<string[]> => {
    const responses = await Promise.all((imageKeys ?? []).map((key) =>
        /^https?:\/\//.test(key) ? Promise.resolve({ success: true, data: key }) : getImage(key)
    ));

    if (responses.some((response) => !response.success || typeof response.data !== "string")) {
        console.warn("Unable to load one or more blog images.");
    }

    return responses.flatMap((response) => response.success && typeof response.data === "string" ? [response.data] : []);
};
