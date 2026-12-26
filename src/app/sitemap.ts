import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/env";
import { SAMPLE_CASE_STUDIES } from "@/lib/sample-cases";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getAppUrl();
  return [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/login`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/signup`, changeFrequency: "monthly", priority: 0.6 },
    ...SAMPLE_CASE_STUDIES.map((study) => ({
      url: `${baseUrl}/examples/${study.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
