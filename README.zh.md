# @unigateway/openclaw-unigateway-provider

[OpenClaw](https://docs.openclaw.ai) 插件，集成 [UniGateway](https://unigateway.ai)——多提供商 LLM 聚合器。通过单一统一的 OpenAI 兼容 API 使用来自 Claude、GPT、Gemini 等的任何模型。

## 快速开始

### 安装

**从 ClawHub 安装（推荐）：**
```bash
openclaw plugins install clawhub:@unigateway/openclaw-unigateway-provider
openclaw gateway restart
```

**从 npm 安装：**
```bash
openclaw plugins install @unigateway/openclaw-unigateway-provider
```

**本地开发：**
```bash
openclaw plugins install -l /path/to/openclaw-unigateway
```

### 配置

1. 从 [UniGateway 仪表板](https://unigateway.ai/dashboard/api-keys) 获取 API 密钥
2. 设置插件：
```bash
openclaw onboard --unigateway-api-key $UNIGATEWAY_API_KEY
```

或设置环境变量：
```bash
export UNIGATEWAY_API_KEY=sk-...
```

### 使用

```bash
openclaw chat -m unigateway/gpt-5.5 "你好"
openclaw chat -m unigateway/claude-sonnet-4.6 "你好"
openclaw chat -m unigateway/gemini-3.1-pro-preview "你好"
```

可用模型动态发现；如果 API 无法访问，将使用静态备用目录。

## 工作原理

| 组件 | 说明 |
|------|------|
| **传输协议** | OpenAI 兼容 API，地址为 `https://unigateway.ai/api` |
| **模型路由** | `unigateway/<model-id>` 前缀通过插件路由，后缀转发至 UniGateway |
| **身份验证** | 单个 `UNIGATEWAY_API_KEY` 环境变量 |
| **模型发现** | 从 `https://api.unigateway.ai/api/models` 动态获取目录，内存缓存 |

## 要求

- OpenClaw `>= 2026.4.14`

## 开发

```bash
npm install
npm run typecheck      # TypeScript 类型检查
npm test               # 单元测试
UNIGATEWAY_API_KEY=sk-... npm run test:live
```

## 许可证

MIT — 参见 [LICENSE](./LICENSE)
