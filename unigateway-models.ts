// Static helpers for the UniGateway provider.
//
// Network-driven catalog discovery now lives in unigateway-capabilities-cache.ts,
// which mirrors the canonical openclaw bundled-provider pattern (see
// extensions/openrouter in the openclaw npm package). This file holds only
// the small, sync, dependency-free static fallback used by provider-catalog.ts
// (the catalog hook) and the constants shared across the plugin.

import type { ModelDefinitionConfig } from "openclaw/plugin-sdk/provider-model-shared";

// Model discovery endpoint (public, no auth needed)
export const UNIGATEWAY_MODELS_DISCOVERY_URL = "https://unigateway.ai/api/models";
// Inference API endpoint (requires API key)
export const UNIGATEWAY_INFERENCE_BASE_URL = "https://api.unigateway.ai/v1";
// Pagination config for model discovery
export const UNIGATEWAY_MODELS_PAGE_SIZE = 100;

const UNIGATEWAY_DEFAULT_CONTEXT_WINDOW = 128_000;
const UNIGATEWAY_DEFAULT_MAX_TOKENS = 4096;
const UNIGATEWAY_DEFAULT_COST = {
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0,
} as const;

// Small static catalog returned by `buildUnigatewayProvider`. Contains only the
// onboarding default model so the picker has something to show before the
// dynamic capabilities cache is warm. Any other unigateway/<id> still works on
// demand via `resolveDynamicModel` + `prepareDynamicModel`.
export function staticUnigatewayModelDefinitions(): ModelDefinitionConfig[] {
  return [
    {
      id: "gpt-5.5",
      name: "GPT-5.5",
      reasoning: true,
      input: ["text", "image"],
      cost: { ...UNIGATEWAY_DEFAULT_COST },
      contextWindow: UNIGATEWAY_DEFAULT_CONTEXT_WINDOW,
      maxTokens: UNIGATEWAY_DEFAULT_MAX_TOKENS,
    },
  ];
}

// Default model used during onboarding
export const UNIGATEWAY_DEFAULT_MODEL_ID = "gpt-5.5";
