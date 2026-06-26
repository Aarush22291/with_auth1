import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { listDrives } from "@/lib/drives.functions";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const drives = await listDrives();
        const paths = [
          "/",
          "/drives",
          "/contact",
          "/donate",
          ...drives.map((d) => `/drives/${d.slug}`),
        ];
        const urls = paths
          .map((p) => `  <url><loc>${BASE_URL}${p}</loc><changefreq>weekly</changefreq></url>`)
          .join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});