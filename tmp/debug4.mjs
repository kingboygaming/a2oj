process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';
const { getAiProviderLabel, isAiConfigured } = await import('../src/lib/lesson/provider.ts');
console.log(isAiConfigured());
console.log(getAiProviderLabel());
// test getBaseUrl indirectly by importing internals? no, not exported.
// reproduce getBaseUrl
function readEnv(name) { return process.env[name]?.trim() ?? ""; }
const configured = readEnv("A2OJ_AI_BASE_URL");
console.log('configured=', JSON.stringify(configured));
console.log(configured.replace(/\/+$/, ""));
