// 内置免费模型测试: 5 个/月, 所有用户开箱即用, 不覆盖用户自有配置
const os = require('os');
const path = require('path');
const fs = require('fs');

const testHome = path.join(os.tmpdir(), 'orcode-builtin-' + Date.now());
fs.mkdirSync(testHome, { recursive: true });
process.env.HOME = testHome;
process.env.USERPROFILE = testHome;

const results = [];
function check(name, cond) {
  results.push([name, !!cond]);
  console.error(`${cond ? '✓' : '✗'} ${name}`);
}

(async () => {
  const { BUILTIN, builtinModels, injectBuiltin } = require('./scripts/builtin-models.js');

  // ==================== 1. 每月 5 个模型 ====================
  check('内置月份已标注', typeof BUILTIN.month === 'string' && BUILTIN.month.length === 7);
  check('每月正好 5 个模型', builtinModels().length === 5);
  check('provider = FluxGate', BUILTIN.provider === 'FluxGate');
  check('baseUrl 已内置', BUILTIN.baseUrl === 'https://fluxgate-model-hub.netlify.app/v1');
  check('apiKey 已内置', typeof BUILTIN.apiKey === 'string' && BUILTIN.apiKey.startsWith('sk-flx-'));
  check('模型 id 完整', builtinModels().every(m => !!m.modelId));
  check('name 有 flux- 前缀', builtinModels().every(m => m.name.startsWith('flux-')));
  check('显示名含月份', builtinModels().every(m => m.displayName.includes(BUILTIN.month)));

  // ==================== 2. 注入空配置 ====================
  const fresh = injectBuiltin({});
  check('空配置注入 5 个模型', fresh.models.length === 5);
  check('空配置注入 key', fresh.apiKeys[BUILTIN.provider] === BUILTIN.apiKey);

  // ==================== 3. 不覆盖用户自有配置 ====================
  const userModel = { name: 'my-gpt', provider: 'openai', baseUrl: 'https://x', modelId: 'gpt-x' };
  const cfg = injectBuiltin({ models: [userModel], apiKeys: { openai: 'sk-my-own' } });
  check('用户原有模型保留', cfg.models.some(m => m.name === 'my-gpt'));
  check('用户原有 key 保留', cfg.apiKeys.openai === 'sk-my-own');
  check('追加后共 6 个模型', cfg.models.length === 6);

  // 用户若自己配了同 provider 的 key, 不覆盖
  const cfg2 = injectBuiltin({ models: [], apiKeys: { FluxGate: 'sk-user-own' } });
  check('用户自有 FluxGate key 不被覆盖', cfg2.apiKeys.FluxGate === 'sk-user-own');

  // 幂等: 重复注入不重复添加
  injectBuiltin(cfg);
  injectBuiltin(cfg);
  check('重复注入幂等 (不重复)', cfg.models.length === 6);

  // ==================== 4. 全新用户开箱即用 ====================
  const tui = require('./scripts/tui.js');
  const state = tui.__test.initState();
  check('全新用户加载 5 个内置模型', state.config.models.length === 5);
  check('全新用户 key 可用', !!state.config.apiKeys.FluxGate);
  check('全新用户默认模型指向内置', state.config.defaultModel && state.config.defaultModel.name.startsWith('flux-'));

  // ==================== 汇总 ====================
  const pass = results.filter(r => r[1]).length;
  console.error(`\n══ 内置模型测试: ${pass}/${results.length} 通过 ══`);
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => {
  console.error('TEST ERROR:', e);
  process.exit(1);
});
