process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';
// replicate
const endpoint = `http://127.0.0.1:58617/v1beta/models/${encodeURIComponent('gemini-test-model')}:generateContent`;
try {
  const r = await fetch(endpoint, {method:'POST', headers:{'content-type':'application/json','x-goog-api-key':'test'}, body: JSON.stringify({contents:[{role:'user',parts:[{text:'hi'}]}]} )});
  console.log(r.status);
  console.log(await r.text());
} catch(e) {
  console.error('fetch err', e.cause?.code || e.message, e.cause?.message);
}
