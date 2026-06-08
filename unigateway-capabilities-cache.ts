// Singleton in-memory cache for UniGateway model capabilities.
// Fetches from https://api.unigateway.ai/api/models and caches results
// to avoid hammering the upstream API.
//
// Mirrors the canonical openclaw bundled-provider pattern (see
// extensions/openrouter in the openclaw npm package).

import type { ModelDefinitionConfig } from "openclaw/plugin-sdk/provider-model-shared";
import { UNIGATEWAY_MODELS_DISCOVERY_URL, UNIGATEWAY_MODELS_PAGE_SIZE } from "./unigateway-models.js";

interface ModelCapability {
  id: string;
  name: string;
  reasoning?: boolean;
  input?: Array<"text" | "image">;
  cost?: {
    input: number;
    output: number;
    cacheRead?: number;
    cacheWrite?: number;
  };
  contextWindow?: number;
  maxTokens?: number;
}

// In-memory cache: modelId → ModelCapability
const capabilitiesCache = new Map<string, ModelCapability>();

// Flag to prevent concurrent fetches
let isFetching = false;
let fetchPromise: Promise<void> | null = null;

/**
 * Fetch all available models from UniGateway API with pagination support.
 * UniGateway API uses: /api/models?page=1&pageSize=100&sortBy=name&sortOrder=asc
 * Results are cached in memory to avoid repeated network calls.
 */
async function fetchAllModelCapabilities(): Promise<void> {
  // If already fetching, wait for the in-flight request
  if (isFetching && fetchPromise) {
    return fetchPromise;
  }

  if (capabilitiesCache.size > 0) {
    return; // Already cached
  }

  isFetching = true;
  fetchPromise = (async () => {
    try {
      let allModels: any[] = [];
      let page = 1;
      let hasMore = true;

      // Paginate through all models
      while (hasMore) {
        const params = `page=${page}&pageSize=${UNIGATEWAY_MODELS_PAGE_SIZE}&sortBy=name&sortOrder=asc`;
        const url = `${UNIGATEWAY_MODELS_DISCOVERY_URL}?${params}`;

        const response = await fetch(url);
        if (!response.ok) {
          console.warn(
            `[UniGateway] Failed to fetch models (page ${page}): ${response.status} ${response.statusText}`
          );
          break;
        }

        const data = await response.json();
        // UniGateway API returns { models: [...], pagination: {...}, total: N }
        const pageModels = Array.isArray(data) ? data : (data.models || []);

        if (pageModels.length === 0) {
          hasMore = false;
          break;
        }

        allModels.push(...pageModels);

        // Check pagination info from API response
        if (data.pagination?.hasNextPage === false) {
          hasMore = false;
        } else if (!data.pagination) {
          // Fallback: if no pagination object, check if we got a full page
          hasMore = pageModels.length === UNIGATEWAY_MODELS_PAGE_SIZE;
        }

        page++;
      }

      // Populate cache with all collected models
      allModels.forEach((model: any) => {
        // Only cache available models
        if (model.status !== "AVAILABLE") {
          return;
        }

        const inputModalities = model.inputModalities || ["text"];
        const inputTypes = inputModalities.map((m: string) =>
          m.toLowerCase() === "text" ? "text" : m.toLowerCase() === "image" ? "image" : null
        ).filter((m: any) => m !== null) as Array<"text" | "image">;

        capabilitiesCache.set(model.id, {
          id: model.id,
          name: model.name || model.id,
          reasoning: model.reasoning ?? false,
          input: inputTypes.length > 0 ? inputTypes : ["text"],
          cost: {
            input: (model.inputPricePerMillion ?? 0) / 1000,
            output: (model.outputPricePerMillion ?? 0) / 1000,
            cacheRead: (model.cacheReadPricePerMillion ?? 0) / 1000 || 0,
            cacheWrite: (model.cacheWritePricePerMillion ?? 0) / 1000 || 0,
          },
          contextWindow: 200_000,
          maxTokens: 4096,
        });
      });

      console.log(
        `[UniGateway] Loaded ${capabilitiesCache.size} models from API (${page - 1} pages)`
      );
    } catch (err) {
      console.warn(
        `[UniGateway] Error fetching model capabilities:`,
        err instanceof Error ? err.message : err
      );
    } finally {
      isFetching = false;
    }
  })();

  return fetchPromise;
}

/**
 * Get cached capabilities for a specific model.
 * Returns undefined if not yet cached (caller should call loadUnigatewayModelCapabilities first).
 */
export function getUnigatewayModelCapabilities(
  modelId: string
): ModelCapability | undefined {
  return capabilitiesCache.get(modelId);
}

/**
 * Load capabilities for a specific model (or all models if not cached yet).
 * Called by the plugin's `prepareDynamicModel` hook before inference.
 */
export async function loadUnigatewayModelCapabilities(
  _modelId?: string
): Promise<void> {
  await fetchAllModelCapabilities();
}

/**
 * Get all cached models as ModelDefinitionConfig[].
 * Used by dynamic catalog building.
 */
export function getAllUnigatewayModels(): ModelDefinitionConfig[] {
  return Array.from(capabilitiesCache.values()).map((cap) => ({
    id: cap.id,
    name: cap.name,
    reasoning: cap.reasoning ?? false,
    input: (cap.input ?? ["text"]) as Array<"text" | "image">,
    cost: {
      input: cap.cost?.input ?? 0,
      output: cap.cost?.output ?? 0,
      cacheRead: cap.cost?.cacheRead ?? 0,
      cacheWrite: cap.cost?.cacheWrite ?? 0,
    },
    contextWindow: cap.contextWindow ?? 128_000,
    maxTokens: cap.maxTokens ?? 4096,
  }));
}
