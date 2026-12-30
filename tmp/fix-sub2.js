const fs=require('fs');
let s=fs.readFileSync('src/app/api/submissions/route.ts','utf8');
const marker="export async function POST(request: Request) {";
const idx=s.indexOf(marker);
if(idx<0){console.log('no'); process.exit(1);}
const insert = `function isSameOrigin(request: Request) {\n  const origin = request.headers.get("origin");\n  const host = request.headers.get("host");\n  if (!origin || !host) return false;\n  try { return new URL(origin).host === host; } catch { return false; }\n}\n\n`;
s = s.slice(0,idx) + insert + s.slice(idx);
// add check inside POST
s = s.replace("export async function POST(request: Request) {\n  const user = await getCurrentUser();", "export async function POST(request: Request) {\n  if (!isSameOrigin(request)) {\n    return NextResponse.json({ error: \"Yêu cầu không hợp lệ (same-origin).\" }, { status: 403 });\n  }\n  const user = await getCurrentUser();");
fs.writeFileSync('src/app/api/submissions/route.ts', s);
console.log('ok');
