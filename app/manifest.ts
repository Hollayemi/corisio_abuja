import type { MetadataRoute } from "next";
import { siteConfig } from "@/app/config/site";

/** Lets people add the site to their home screen, which iPhones require for notifications. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2C337C",
    icons: [{ src: "/icon.png", sizes: "any", type: "image/png" }],
  };
}
