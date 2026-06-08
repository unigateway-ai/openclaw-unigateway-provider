// 简单的测试脚本，查看动态获取的模型结构
import {
  loadUnigatewayModelCapabilities,
  getAllUnigatewayModels,
} from "./unigateway-capabilities-cache.js";

async function testModelDiscovery() {
  console.log("🚀 开始获取 UniGateway 模型列表...\n");

  try {
    // 加载所有模型
    await loadUnigatewayModelCapabilities();

    // 获取所有缓存的模型
    const models = getAllUnigatewayModels();

    console.log(`✅ 成功获取 ${models.length} 个模型\n`);
    console.log("📋 模型列表结构：\n");
    console.log(JSON.stringify(models, null, 2));

    // 显示前 5 个模型的详细信息
    console.log("\n\n📊 前 5 个模型的详细信息：\n");
    models.slice(0, 5).forEach((model, index) => {
      console.log(`${index + 1}. ${model.name}`);
      console.log(`   ID: ${model.id}`);
      console.log(`   推理: ${model.reasoning}`);
      console.log(`   输入格式: ${model.input.join(", ")}`);
      console.log(`   成本 (输入/百万token): $${model.cost.input}`);
      console.log(`   成本 (输出/百万token): $${model.cost.output}`);
      console.log(`   上下文窗口: ${model.contextWindow.toLocaleString()}`);
      console.log(`   最大输出: ${model.maxTokens}`);
      console.log();
    });

    // 统计可用的模型类型
    console.log("📈 模型统计：\n");
    const byProvider = models.reduce(
      (acc, model) => {
        const provider = model.id.split("-")[0];
        if (!acc[provider]) acc[provider] = 0;
        acc[provider]++;
        return acc;
      },
      {} as Record<string, number>
    );

    Object.entries(byProvider).forEach(([provider, count]) => {
      console.log(`   ${provider}: ${count} 个模型`);
    });

    console.log(`\n   总计: ${models.length} 个模型`);
  } catch (error) {
    console.error(
      "❌ 获取模型失败:",
      error instanceof Error ? error.message : error
    );
  }
}

testModelDiscovery();
