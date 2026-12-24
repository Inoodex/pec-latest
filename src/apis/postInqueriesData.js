// export const postInqueriesData = async (url = "", data) => {
//     // Use relative URL so Next.js rewrites proxy it (avoids CORS on client-side)
//     const baseUrl = `${process.env.NEXT_PUBLIC_SITE_URL}${process.env.NEXT_PUBLIC_BASE_URL}`;
//     const api_url = `${baseUrl}/${url}`;
//     try {
//         const response = await fetch(api_url, {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json",
//             },
//             body: JSON.stringify(data),
//         });
//         return await response.json();
//     } catch (error) {
//         console.error("Error fetching data:", error);
//         throw error;
//     }
// };

const getBaseUrl = () => {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
    const basePath = process.env.NEXT_PUBLIC_BASE_URL || "/api/public";
    return `${siteUrl}${basePath}`;
};

export const postInqueriesData = async (url = "", data) => {
    const api_url =
        url === "contact"
            ? `${getBaseUrl()}/contact`
            : `${getBaseUrl()}/${url}`;
    const isFormData =
        typeof FormData !== "undefined" && data instanceof FormData;
    try {
        const response = await fetch(api_url, {
            method: "POST",
            headers: {
                Accept: "application/json",
                ...(isFormData ? {} : { "Content-Type": "application/json" }),
            },
            body: isFormData ? data : JSON.stringify(data),
        });

        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch (e) {
            console.error(
                "Invalid JSON response from server:",
                text.substring(0, 100),
            );
            throw new Error("Server returned non-JSON response");
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        throw error;
    }
};
