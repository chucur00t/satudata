import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = "https://data.kalbarprov.go.id";

    return [
        { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
        { url: `${baseUrl}/search`, changeFrequency: "daily", priority: 0.9 },
        { url: `${baseUrl}/organisasi`, changeFrequency: "weekly", priority: 0.8 },
        { url: `${baseUrl}/grup`, changeFrequency: "weekly", priority: 0.8 },
        { url: `${baseUrl}/statistik`, changeFrequency: "weekly", priority: 0.7 },
        { url: `${baseUrl}/tentang`, changeFrequency: "monthly", priority: 0.5 },
        { url: `${baseUrl}/api-docs`, changeFrequency: "monthly", priority: 0.4 },
    ];
}
