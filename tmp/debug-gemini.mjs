process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';
const { generateLessonWithLlm } = await import('../src/lib/lesson/provider.ts');
try {
  const r = await generateLessonWithLlm({topic:'Tổng hai số',level:'beginner',mode:'QUICK',durationMinutes:45,language:'CPP',includeReferenceSolution:true,includeHiddenTests:true});
  console.log('OK', r.content.title);
} catch(e) {
  console.error('ERR', e.name, e.code, e.status, e.message);
  console.error(e.stack?.split('\n').slice(0,4).join('\n'));
}
