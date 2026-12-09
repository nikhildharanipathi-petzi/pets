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
  ];
}
