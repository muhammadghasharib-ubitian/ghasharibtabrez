import type { QueryClient } from "@tanstack/react-query";
import { persistQueryClient } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";

let started = false;

/**
 * Client-only localStorage cache persistence: restored data renders instantly
 * on revisit while fresh data is fetched silently in the background.
 */
export function startQueryPersistence(queryClient: QueryClient) {
  if (started || typeof window === "undefined") return;
  started = true;
  try {
    const persister = createSyncStoragePersister({
      storage: window.localStorage,
      key: "lb-query-cache",
      throttleTime: 1000,
    });
    persistQueryClient({
      queryClient,
      persister,
      maxAge: 24 * 60 * 60 * 1000,
      dehydrateOptions: {
        // only persist successful, public (non-auth) data
        shouldDehydrateQuery: (q) =>
          q.state.status === "success" && q.queryKey?.[0] === "public",
      },
    });
  } catch {
    // storage unavailable (private mode) — cache stays in memory only
  }
}
