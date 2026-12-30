process.env.GEMINI_API_KEY='test-local-key';
process.env.A2OJ_AI_PROVIDER='gemini';
process.env.A2OJ_AI_BASE_URL='http://127.0.0.1:58617/v1beta';
process.env.GEMINI_MODEL='gemini-test-model';
const { llmLessonOutputSchema } = await import('../src/lib/lesson/schemas.ts');
const payload = {
  title: 'Tổng hai số',
  description: 'Bài học nhập hai số và in tổng.',
  learningObjectives: ['Đọc input', 'Tính tổng'],
  difficulty: 'EASY',
  topics: ['io', 'math'],
  prerequisites: [],
  lessonContent: '## Mục tiêu\nTính tổng hai số nguyên.',
  examples: [{ input: '1 2', output: '3', explanation: '1+2=3' }],
  problemStatement: 'Cho hai số nguyên a b. In a+b.',
  inputFormat: 'Hai số nguyên a b.',
  outputFormat: 'Một số nguyên là tổng.',
  constraints: ' -10^9 <= a,b <= 10^9',
  sampleTests: [{ input: '1 2', output: '3', explanation: 'mẫu' }],
  hiddenTests: [
    { input: '0 0', output: '0', kind: 'edge', points: 50 },
    { input: '-5 7', output: '2', kind: 'edge', points: 50 }
  ],
  referenceSolution: { language: 'CPP', code: '#include <bits/stdc++.h>\nusing namespace std; int main(){long long a,b; if(!(cin>>a>>b)) return 0; cout<<a+b; return 0;}'} ,
  solutionExplanation: 'Đọc hai số và in tổng.',
  timeLimit: 1000,
  memoryLimit: 256,
};
const r = llmLessonOutputSchema.safeParse(payload);
if (!r.success) console.log(JSON.stringify(r.error.issues.slice(0,10), null, 2));
else console.log('OK');
