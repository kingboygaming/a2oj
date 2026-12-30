process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';

const { generateLessonWithLlm, isAiConfigured, getAiProviderLabel } = await import('../src/lib/lesson/provider.ts');

const base = {
  topic: 'Tổng hai số',
  level: 'beginner',
  mode: 'QUICK',
  durationMinutes: 45,
  language: 'CPP',
  includeReferenceSolution: true,
  includeHiddenTests: true,
};

async function run(name, fn) {
  try {
    const r = await fn();
    console.log('PASS', name, typeof r === 'string' ? r : JSON.stringify(r).slice(0,200));
  } catch (e) {
    console.log('FAIL', name, e.name, e.code, e.status, e.message);
  }
}

await run('configured', async () => ({ configured: isAiConfigured(), label: getAiProviderLabel() }));
await run('ok', async () => {
  const r = await generateLessonWithLlm(base);
  return { provider:r.provider, model:r.model, title:r.content.title, hidden:r.hiddenTests.length, lang:r.content.referenceSolution.language };
});
await run('schema_missing', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta?scenario=schema_missing';
  try { await generateLessonWithLlm(base); return 'unexpected'; }
  catch(e){ return {code:e.code,status:e.status}; }
});
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
await run('badkey', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta?scenario=badkey';
  try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status,msg:e.message.slice(0,60)}; }
});
await run('ratelimit', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta?scenario=ratelimit';
  try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; }
});
await run('unavailable', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta?scenario=unavailable';
  try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; }
});
await run('safety', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta?scenario=safety';
  try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status,msg:e.message.slice(0,60)}; }
});
await run('badjson', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta?scenario=badjson';
  try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; }
});
await run('invalid_key_missing', async () => {
  process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
  delete process.env.GEMINI_API_KEY;
  delete process.env.A2OJ_AI_API_KEY;
  try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; }
});
