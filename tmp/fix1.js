const fs = require('fs');
let s = fs.readFileSync('src/lib/lesson/provider.ts', 'utf8');
// fix guidedNotes bug
s = s.replace("const notes = params.guidedNotes.trim();", "const notes = (params.guidedNotes ?? '').trim();");
// remove debug logs
s = s.replace("  console.error('[DBG] kind=',kind,'model=',model,'provider=',provider,'hasKey=',!!apiKey);\n", "");
s = s.replace("      console.error('[DBG] rawTextLen', rawText?.length, 'kind', kind);\n", "");
s = s.replace("      console.error('[DBG] candidate keys', candidate && typeof candidate==='object' ? Object.keys(candidate).slice(0,5) : typeof candidate);\n", "");
fs.writeFileSync('src/lib/lesson/provider.ts', s, 'utf8');
console.log('ok');
