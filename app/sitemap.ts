import type { MetadataRoute } from "next";
import { residences } from "@/data/residences";
import { getSiteOrigin } from "@/lib/site-origin";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getSiteOrigin();
  const primaryRoutes = [
    "",
    "/residences",
    "/districts",
    "/villa",
    "/studio",
    "/contact",
    "/privacy",
  ];
  const routes = [
    ...primaryRoutes,
    ...residences.map((residence) => `/residences/${residence.slug}`),
  ];

  return routes.map((route) => ({
    url: `${origin}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/residences" ? 0.9 : 0.7,
  }));
}
