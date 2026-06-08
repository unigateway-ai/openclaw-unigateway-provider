# @unigateway/openclaw-unigateway-provider

External [OpenClaw](https://docs.openclaw.ai) plugin that adds the
[UniGateway](https://unigateway.ai) LLM provider — a multi-provider LLM aggregator that
routes requests through a single OpenAI-compatible API.

This plugin enables seamless integration of UniGateway models with OpenClaw, providing
access to multiple LLM providers through one unified interface.

## Install

The standard ClawHub flow:

```bash
openclaw plugins install clawhub:@unigateway/openclaw-unigateway-provider
openclaw gateway restart
```

A bare npm-safe spec also works — OpenClaw tries ClawHub first, then npm:

```bash
openclaw plugins install @unigateway/openclaw-unigateway-provider
```

For local development:

```bash
openclaw plugins install -l /path/to/openclaw-unigateway   # symlink for fast iteration
# or
openclaw plugins install /path/to/openclaw-unigateway      # copy into managed install dir
```

## Configure

Get an API key from the
[UniGateway API-Key page](https://unigateway.ai/dashboard/api-keys), then run:

```bash
openclaw onboard --unigateway-api-key $UNIGATEWAY_API_KEY
```

Or set `UNIGATEWAY_API_KEY` in your environment and OpenClaw will pick it up
automatically. The default agent model is set to `unigateway/gpt-5.5`; pick
a different one with `-m`:

```bash
openclaw chat -m unigateway/gpt-5.5 "hello"
openclaw chat -m unigateway/claude-sonnet-4.6 "hello"
openclaw chat -m unigateway/gemini-3.1-pro-preview "hello"
```

Available models are discovered dynamically from
`https://api.unigateway.ai/api/models` on each catalog refresh; if discovery is
unreachable, a small static catalog is used as a fallback.

## How it works

- **Transport:** OpenAI-compatible (`api: "openai-completions"`) against
  `https://unigateway.ai/api`.
- **Model namespacing:** every UniGateway model is referenced as
  `unigateway/<model-id>` — the prefix routes the request through this plugin;
  the suffix is forwarded to UniGateway as the upstream `model` field.
- **Auth:** single `UNIGATEWAY_API_KEY` env var (or `--unigateway-api-key` flag
  during onboarding); the manifest declares this so OpenClaw can detect
  credentials before the plugin runtime loads.
- **Catalog discovery:** dynamically fetches available models from
  `https://unigateway.ai/api/models?page=1&pageSize=100&sortBy=name&sortOrder=asc` with an in-memory singleton cache.

## Compatibility

- Requires OpenClaw `>= 2026.4.14`. Older hosts will fail closed at install
  time per the manifest's `compat.minGatewayVersion`.

## Development

```bash
pnpm install
pnpm typecheck         # tsc --noEmit
pnpm test              # vitest unit tests
UNIGATEWAY_API_KEY=sk-... pnpm test:live
```

## License

MIT — see [LICENSE](./LICENSE).
