// UniGateway LLM provider plugin for OpenClaw.
//
// Integrates with https://api.unigateway.ai to provide access to multiple
// LLM providers through a single OpenAI-compatible API.
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { createProviderApiKeyAuthMethod } from "openclaw/plugin-sdk/provider-auth";
import { applyUnigatewayConfig } from "./onboard.js";
import { buildUnigatewayProvider } from "./provider-catalog.js";
import { getUnigatewayModelCapabilities, loadUnigatewayModelCapabilities, } from "./unigateway-capabilities-cache.js";
import { UNIGATEWAY_INFERENCE_BASE_URL } from "./unigateway-models.js";
const PROVIDER_ID = "unigateway";
const UNIGATEWAY_DEFAULT_CONTEXT_WINDOW = 128000;
const UNIGATEWAY_DEFAULT_MAX_TOKENS = 4096;
function buildDynamicUnigatewayModel(ctx) {
    const caps = getUnigatewayModelCapabilities(ctx.modelId);
    return {
        id: ctx.modelId,
        name: caps?.name ?? ctx.modelId,
        api: "openai-completions",
        provider: PROVIDER_ID,
        baseUrl: UNIGATEWAY_INFERENCE_BASE_URL,
        reasoning: caps?.reasoning ?? false,
        input: caps?.input ?? ["text"],
        cost: {
            input: caps?.cost?.input ?? 0,
            output: caps?.cost?.output ?? 0,
            cacheRead: caps?.cost?.cacheRead ?? 0,
            cacheWrite: caps?.cost?.cacheWrite ?? 0,
        },
        contextWindow: caps?.contextWindow ?? UNIGATEWAY_DEFAULT_CONTEXT_WINDOW,
        maxTokens: caps?.maxTokens ?? UNIGATEWAY_DEFAULT_MAX_TOKENS,
    };
}
export default definePluginEntry({
    id: PROVIDER_ID,
    name: "UniGateway Provider",
    description: "External UniGateway provider plugin",
    register(api) {
        api.registerProvider({
            id: PROVIDER_ID,
            label: "UniGateway",
            docsPath: "/providers/unigateway",
            envVars: ["UNIGATEWAY_API_KEY"],
            auth: [
                createProviderApiKeyAuthMethod({
                    providerId: PROVIDER_ID,
                    methodId: "api-key",
                    label: "UniGateway API key",
                    hint: "API key",
                    optionKey: "unigatewayApiKey",
                    flagName: "--unigateway-api-key",
                    envVar: "UNIGATEWAY_API_KEY",
                    promptMessage: "Enter UniGateway API key",
                    expectedProviders: [PROVIDER_ID],
                    applyConfig: (cfg) => applyUnigatewayConfig(cfg),
                    wizard: {
                        choiceId: "unigateway-api-key",
                        choiceLabel: "UniGateway API key",
                        groupId: "unigateway",
                        groupLabel: "UniGateway",
                        groupHint: "API key",
                    },
                }),
            ],
            catalog: {
                order: "simple",
                run: async (ctx) => {
                    const apiKey = ctx.resolveProviderApiKey(PROVIDER_ID).apiKey;
                    if (!apiKey)
                        return null;
                    return { provider: { ...buildUnigatewayProvider(), apiKey } };
                },
            },
            staticCatalog: {
                order: "simple",
                run: async () => ({ provider: buildUnigatewayProvider() }),
            },
            resolveDynamicModel: (ctx) => buildDynamicUnigatewayModel(ctx),
            prepareDynamicModel: async (ctx) => {
                await loadUnigatewayModelCapabilities(ctx.modelId);
            },
        });
    },
});
//# sourceMappingURL=index.js.map