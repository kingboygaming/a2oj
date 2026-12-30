process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';
const realFetch = globalThis.fetch;
globalThis.fetch = async (...args) => {
  console.error('[FETCH]', args[0]);
  try {
    const r = await realFetch(...args);
    console.error('[FETCH status]', r.status);
    return r;
  } catch(e) {
    console.error('[FETCH err]', e.message);
    throw e;
  }
};
const { generateLessonWithLlm } = await import('../src/lib/lesson/provider.ts');
try {
  await generateLessonWithLlm({topic:'Tổng hai số',level:'beginner',mode:'QUICK',durationMinutes:45,language:'CPP',includeReferenceSolution:true,includeHiddenTests:true});
} catch(e) {
  console.error('FINAL', e.code, e.message);
}
