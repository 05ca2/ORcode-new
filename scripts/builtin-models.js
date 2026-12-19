// ============ 内置免费模型 (每月轮换, 集中在这里改一处即可) ============
// 由 ORcode 维护者提供: 所有下载用户开箱即用, 无需自己配置 API Key。
// 额度: 每个用户每周 50 元 (由服务端按用户限制)。
// 更换月份时: 改 MONTH / 数组里的 5 个模型, 然后重新发版即可。
const BUILTIN = {
  month: '2026-12',
  provider: 'FluxGate',
  baseUrl: 'https://fluxgate-model-hub.netlify.app/v1',
  apiKey: 'sk-flx-daqjuphQCIfQ4vDLFD5KuAp6ltId6Xf9',
  models: [
    { id: 'qwen-3.8-flash',      name: 'Qwen',      context: '1M',  note: '最便宜·快' },
    { id: 'deepseek-flash',      name: 'DeepSeek',  context: '1M',  note: '通用·便宜' },
    { id: 'sensenova-6.9-flash', name: 'SenseNova', context: '1M',  note: '多模态·便宜' },
    { id: 'glm-5.3-flash',       name: 'GLM',       context: '1M',  note: '中文强·便宜' },
    { id: 'kimi-k3',             name: 'Kimi',      context: '1M',  note: '旗舰·长文' }
  ]
};

// 生成内置模型条目 (name 加 flux- 前缀, 避免与用户自定义模型重名)
function builtinModels() {
  return BUILTIN.models.map(m => ({
    name: `flux-${m.id}`,
    provider: BUILTIN.provider,
    baseUrl: BUILTIN.baseUrl,
    modelId: m.id,
    displayName: `${m.name} ${m.id} · 免费额度 ${BUILTIN.month}`
  }));
}

// 把内置模型与 key 注入用户配置 (不覆盖用户已有同名模型/key)
function injectBuiltin(cfg) {
  if (!cfg || typeof cfg !== 'object') return cfg;
  cfg.models = cfg.models || [];
  cfg.apiKeys = cfg.apiKeys || {};
  // key 按 provider 写入 (callModelSafe 从 apiKeys[provider] 取); 用户若已配同 provider 则保留其自己的
  if (!cfg.apiKeys[BUILTIN.provider]) cfg.apiKeys[BUILTIN.provider] = BUILTIN.apiKey;
  const existing = new Set(cfg.models.map(m => m.name));
  for (const m of builtinModels()) {
    if (existing.has(m.name)) continue;
    cfg.models.push(m);
    existing.add(m.name);
  }
  // 没有默认模型时, 指向第一个内置免费模型 (开箱即用)
  if (!cfg.defaultModel && cfg.models.length > 0) {
    cfg.defaultModel = { name: cfg.models[0].name, provider: cfg.models[0].provider };
  }
  return cfg;
}

module.exports = { BUILTIN, builtinModels, injectBuiltin };
