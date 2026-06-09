import type { ModelDefinitionConfig } from "openclaw/plugin-sdk/provider-model-shared";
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
/**
 * Get cached capabilities for a specific model.
 * Returns undefined if not yet cached (caller should call loadUnigatewayModelCapabilities first).
 */
export declare function getUnigatewayModelCapabilities(modelId: string): ModelCapability | undefined;
/**
 * Load capabilities for a specific model (or all models if not cached yet).
 * Called by the plugin's `prepareDynamicModel` hook before inference.
 */
export declare function loadUnigatewayModelCapabilities(_modelId?: string): Promise<void>;
/**
 * Get all cached models as ModelDefinitionConfig[].
 * Used by dynamic catalog building.
 */
export declare function getAllUnigatewayModels(): ModelDefinitionConfig[];
export {};
//# sourceMappingURL=unigateway-capabilities-cache.d.ts.map