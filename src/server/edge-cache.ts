import { env } from "cloudflare:workers";
import { edgeCacheKey } from "@/server/edge-cache-key";

export async function respondWithEdgeCache(
  request: Request,
  lookup: Readonly<Record<string, string>>,
  producer: () => Promise<Response>,
): Promise<Response> {
  const cache = await caches.open("public-data");
  const cacheKey = new Request(edgeCacheKey(request.url, lookup, env.CF_VERSION_METADATA.id), {
    method: "GET",
  });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const response = await producer();
  if (response.ok && !response.headers.get("cache-control")?.includes("no-store")) {
    try {
      await cache.put(cacheKey, response.clone());
    } catch (error) {
      console.warn(
        JSON.stringify({
          event: "edge_cache_write_error",
          message: error instanceof Error ? error.message : "Unknown error",
        }),
      );
    }
  }

  return response;
}
