process.env.GEMINI_API_KEY = 'test-local-key';
process.env.A2OJ_AI_PROVIDER = 'gemini';
process.env.A2OJ_AI_BASE_URL = 'http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL = 'gemini-test-model';
const mod = await import('../src/lib/lesson/provider.ts');
// manually reproduce
const params = {topic:'Tổng hai số',level:'beginner',mode:'QUICK',durationMinutes:45,language:'CPP',includeReferenceSolution:true,includeHiddenTests:true};
try {
  // call generateLessonWithLlm but catch inner by re-implementing? no.
  // Instead, step through the pieces
  const endpoint = `http://127.0.0.1:58617/v1beta/models/${encodeURIComponent('gemini-test-model')}:generateContent`;
  const res = await fetch(endpoint, {method:'POST', headers:{'content-type':'application/json','x-goog-api-key':'test'}, body: JSON.stringify({contents:[{role:'user',parts:[{text:'hi'}]}], generationConfig:{responseMimeType:'application/json'}})});
  const text = await res.text();
  const payload = JSON.parse(text);
  console.log('payload ok', !!payload.candidates);
  // simulate parseGeminiText
  const candidate = payload.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  const t = parts.map((part) => (typeof part.text === "string" ? part.text : "")).join("").trim();
  console.log('text len', t.length);
  const obj = JSON.parse(t);
  console.log('obj.title', obj.title);
} catch(e) { console.error(e); }
