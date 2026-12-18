import type { MetadataRoute } from "next"

import { getPostEffectiveDate } from "@/lib/posts"
import { redirectedBlogSlugs, redirectedSolutionSlugs } from "@/lib/legacy-redirects"
import { portfolioProjects } from "@/lib/portfolio-projects"
import { getVisiblePostsLive } from "@/lib/server-posts"
import { site } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.siteUrl.replace(/\/$/, "")
  const staticRoutes = [
    "/",
    "/about",
    "/solutions",
    "/solutions/earlier-products",
    "/interfaces",
    "/blog",
    "/ai",
    "/analytics",
    "/privacy",
    "/contact",
    "/developers",
  ]

  const solutionRoutes = portfolioProjects
    .filter((project) => !redirectedSolutionSlugs.has(project.slug))
    .map((project) => ({
    url: `${base}/solutions/${project.slug}`,
    lastModified: new Date(project.lastUpdated),
  }))

  return [
    ...staticRoutes.map((route) => ({ url: `${base}${route}`, lastModified: new Date() })),
    ...solutionRoutes,
    ...getVisiblePostsLive().filter((post) => !redirectedBlogSlugs.has(post.slug)).map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(getPostEffectiveDate(post)),
    })),
  ]
}
