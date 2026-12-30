process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';
const { generateLessonWithLlm } = await import('../src/lib/lesson/provider.ts');
try {
  await generateLessonWithLlm({topic:'Tổng hai số',level:'beginner',mode:'QUICK',durationMinutes:45,language:'CPP',includeReferenceSolution:true,includeHiddenTests:true});
} catch(e) {
  console.error('ERR', e.code, e.message);
  // retry manually to see schema issues
}
