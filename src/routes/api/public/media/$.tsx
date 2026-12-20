import { createFileRoute } from "@tanstack/react-router";
import { loadMedia } from "@/lib/site.server";

// Serves the site's own public images (uploaded by administrators). Nothing private lives in
// this bucket, so no caller check is needed; the path is restricted to plain file names.
const SAFE_PATH = /^[a-z0-9][a-z0-9/_-]{0,180}\.(png|jpe?g|webp|avif|gif|svg)$/i;

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!SAFE_PATH.test(path) || path.includes("//")) {
          return new Response("Not found", { status: 404 });
        }
        const file = await loadMedia(path);
        if (!file) return new Response("Not found", { status: 404 });
        return new Response(file.body, {
          headers: {
            "content-type": file.type,
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
