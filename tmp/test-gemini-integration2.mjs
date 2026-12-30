process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';

const { generateLessonWithLlm, isAiConfigured, getAiProviderLabel } = await import('../src/lib/lesson/provider.ts');

const base = { topic: 'Tổng hai số', level: 'beginner', mode: 'QUICK', durationMinutes: 45, language: 'CPP', includeReferenceSolution: true, includeHiddenTests: true };
async function run(name, fn) {
  try { const r = await fn(); console.log('PASS', name, typeof r === 'string' ? r : JSON.stringify(r).slice(0,220)); }
  catch (e) { console.log('FAIL', name, e.name, e.code, e.status, (e.message||'').slice(0,140)); }
}

await run('configured', async () => ({ configured: isAiConfigured(), label: getAiProviderLabel() }));
await run('ok', async () => { const r = await generateLessonWithLlm(base); return { provider:r.provider, model:r.model, title:r.content.title, hidden:r.hiddenTests.length, lang:r.content.referenceSolution.language }; });
process.env.GEMINI_MODEL = 'scenario__schema_missing';
await run('schema_missing', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; } });
process.env.GEMINI_MODEL = 'scenario__badkey';
await run('badkey_401', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status,msg:e.message.slice(0,80)}; } });
process.env.GEMINI_MODEL = 'scenario__ratelimit';
await run('ratelimit_429', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; } });
process.env.GEMINI_MODEL = 'scenario__unavailable';
await run('unavailable_503', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; } });
process.env.GEMINI_MODEL = 'scenario__safety';
await run('safety_block', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status,msg:e.message.slice(0,80)}; } });
process.env.GEMINI_MODEL = 'scenario__badjson';
await run('badjson', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status}; } });
process.env.GEMINI_MODEL = 'gemini-test-model';
delete process.env.GEMINI_API_KEY; delete process.env.A2OJ_AI_API_KEY;
await run('missing_key', async () => { try { await generateLessonWithLlm(base); return 'unexpected'; } catch(e){ return {code:e.code,status:e.status,msg:e.message.slice(0,80)}; } });
