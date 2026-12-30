process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';

function readEnv(name) { return process.env[name]?.trim() ?? ""; }
function resolveProviderKind() {
  const explicit = readEnv("A2OJ_AI_PROVIDER").toLowerCase();
  if (explicit === "gemini") return "gemini";
  if (explicit === "openai" || explicit === "openai-compatible" || explicit === "openai_compatible") return "openai-compatible";
  if (readEnv("GEMINI_API_KEY")) return "gemini";
  if (readEnv("A2OJ_AI_API_KEY")) return "openai-compatible";
  return "gemini";
}
function getApiKey(kind) {
  if (kind === "gemini") return readEnv("GEMINI_API_KEY") || readEnv("A2OJ_AI_API_KEY");
  return readEnv("A2OJ_AI_API_KEY") || readEnv("GEMINI_API_KEY");
}
function getBaseUrl(kind) {
  const configured = readEnv("A2OJ_AI_BASE_URL");
  if (configured) return configured.replace(/\/+$/, "");
  return kind === "gemini" ? "https://generativelanguage.googleapis.com/v1beta" : "https://api.openai.com/v1";
}
function getModel(kind) {
  const explicit = readEnv("GEMINI_MODEL") || readEnv("A2OJ_AI_MODEL");
  if (explicit) return explicit;
  return kind === "gemini" ? "gemini-3.5-flash-lite" : "gpt-4o-mini";
}
const kind = resolveProviderKind();
const apiKey = getApiKey(kind);
const model = getModel(kind);
console.log({kind, hasKey:!!apiKey, model, base:getBaseUrl(kind)});
const endpoint = `${getBaseUrl("gemini")}/models/${encodeURIComponent(model)}:generateContent`;
console.log(endpoint);
