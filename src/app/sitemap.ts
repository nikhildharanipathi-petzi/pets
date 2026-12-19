import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// required for `output: "export"`: emits a static /sitemap.xml at build time
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${site.url}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...["privacy", "terms", "delete-account"].map((page) => ({
      url: `${site.url}/${page}/`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
