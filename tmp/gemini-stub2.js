const http = require('http');
function json(res, status, obj) { const body = JSON.stringify(obj); res.writeHead(status, { 'content-type': 'application/json' }); res.end(body); }
const server = http.createServer((req, res) => {
  let body = ''; req.on('data', c => body += c);
  req.on('end', () => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'POST' && url.pathname.includes(':generateContent')) {
      // scenario can be encoded as /v1beta/models/scenario__<name>:generateContent
      const m = url.pathname.match(/models\/([^:\/]+):generateContent/);
      const model = m ? decodeURIComponent(m[1]) : '';
      const scenario = model.startsWith('scenario__') ? model.slice('scenario__'.length) : (url.searchParams.get('scenario') || 'ok');
      if (scenario === 'badkey') return json(res, 401, { error: { code: 401, message: 'API key not valid' } });
      if (scenario === 'ratelimit') return json(res, 429, { error: { code: 429, message: 'Resource exhausted' } });
      if (scenario === 'unavailable') return json(res, 503, { error: { code: 503, message: 'Service unavailable' } });
      if (scenario === 'timeout') return setTimeout(() => json(res, 200, {}), 60000);
      if (scenario === 'badjson') { res.writeHead(200, {'content-type':'application/json'}); return res.end('{not json'); }
      if (scenario === 'schema_missing') {
        return json(res, 200, { candidates: [{ content: { parts: [{ text: JSON.stringify({ title:'x' }) }] }, finishReason: 'STOP' }] });
      }
      if (scenario === 'safety') {
        return json(res, 200, { candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }] });
      }
      const payload = {
        title: 'Tổng hai số', description: 'Bài học nhập hai số và in tổng.',
        learningObjectives: ['Đọc input', 'Tính tổng'], difficulty: 'EASY',
        topics: ['io', 'math'], prerequisites: [], lessonContent: '## Mục tiêu\nTính tổng hai số nguyên.',
        examples: [{ title: 'Ví dụ 1', code: '1 2', explanation: '1+2=3' }],
        problemStatement: 'Cho hai số nguyên a b. In a+b.', inputFormat: 'Hai số nguyên a b.', outputFormat: 'Một số nguyên là tổng.',
        constraints: '-10^9 <= a,b <= 10^9',
        sampleTests: [{ input: '1 2', output: '3', explanation: 'mẫu' }],
        hiddenTests: [ { input: '0 0', output: '0', kind: 'edge', points: 50, order: 0 }, { input: '-5 7', output: '2', kind: 'edge', points: 50, order: 1 } ],
        referenceSolution: { language: 'CPP', source: '#include <bits/stdc++.h>\nusing namespace std; int main(){long long a,b; if(!(cin>>a>>b)) return 0; cout<<a+b; return 0;}'} ,
        solutionExplanation: 'Đọc hai số và in tổng.', timeLimitMs: 1000, memoryLimitMb: 256,
      };
      return json(res, 200, { candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] }, finishReason: 'STOP' }] });
    }
    json(res, 404, { error: 'not found' });
  });
});
server.listen(58617, '127.0.0.1', () => console.log('PORT=' + server.address().port));
