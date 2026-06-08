// External plugin port of the UniGateway provider.
// Handles configuration application during onboarding.

import {
  applyAgentDefaultModelPrimary,
  applyProviderConfigWithModelCatalog,
  type OpenClawConfig,
} from "openclaw/plugin-sdk/provider-onboard";
import { UNIGATEWAY_INFERENCE_BASE_URL, UNIGATEWAY_DEFAULT_MODEL_ID } from "./unigateway-models.js";

export const UNIGATEWAY_DEFAULT_MODEL_REF = `unigateway/${UNIGATEWAY_DEFAULT_MODEL_ID}`;

export function applyUnigatewayProviderConfig(cfg: OpenClawConfig): OpenClawConfig {
  // Pass through the user's existing agent-models map without seeding our own
  // entry. `agents.defaults.models` doubles as the agent's allowlist: any key
  // there is the *only* model the agent is permitted to switch to via /model.
  // Seeding even a single entry collapses the allowlist to that one model and
  // trips "model not allowed" for the other models. Leaving the map alone
  // (empty by default) means no allowlist enforcement — every model in the
  // runtime catalog is freely selectable. The default model is still set via
  // applyAgentDefaultModelPrimary in applyUnigatewayConfig.
  //
  // Pass an EMPTY catalog so the runtime `buildProvider` (which fetches
  // /api/models) becomes the sole source of truth for the model list.
  // Writing a non-empty static catalog shadows runtime discovery; the runtime
  // path already returns a 1-model fallback when discovery is unreachable, so
  // offline behavior is unchanged.
  return applyProviderConfigWithModelCatalog(cfg, {
    agentModels: cfg.agents?.defaults?.models ?? {},
    providerId: "unigateway",
    api: "openai-completions",
    baseUrl: UNIGATEWAY_INFERENCE_BASE_URL,
    catalogModels: [],
  });
}

export function applyUnigatewayConfig(cfg: OpenClawConfig): OpenClawConfig {
  return applyAgentDefaultModelPrimary(
    applyUnigatewayProviderConfig(cfg),
    UNIGATEWAY_DEFAULT_MODEL_REF
  );
}
