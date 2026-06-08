// Returns a small, static provider catalog. The full UniGateway model list
// is reachable via `resolveDynamicModel` + `prepareDynamicModel` in index.ts,
// backed by the singleton in unigateway-capabilities-cache.ts.
//
// Keeping the catalog small here matches the canonical openclaw bundled-
// provider pattern (e.g. extensions/openrouter ships only ~2 entries here)
// and avoids the cold-cache UX bug where pickers showed an empty/short list
// until the first inference call warmed a per-call fetch.

import type { ModelProviderConfig } from "openclaw/plugin-sdk/provider-model-shared";
import { staticUnigatewayModelDefinitions, UNIGATEWAY_INFERENCE_BASE_URL } from "./unigateway-models.js";

export function buildUnigatewayProvider(): ModelProviderConfig {
  return {
    baseUrl: UNIGATEWAY_INFERENCE_BASE_URL,
    api: "openai-completions",
    models: staticUnigatewayModelDefinitions(),
  };
}
