import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

/** Public library open to every crawler (search engines and AI answer engines); app and API pages closed. */
export default function robots(): MetadataRoute.Robots {
  const closed = ["/api/", "/content/", "/admin", "/hi/admin", "/login", "/hi/login", "/confirm", "/hi/confirm", "/welcome", "/hi/welcome", "/reset-password", "/hi/reset-password"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: closed }],
    sitemap: absolute("/sitemap.xml"),
  };
}
