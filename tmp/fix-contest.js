const fs=require('fs');
let s=fs.readFileSync('src/app/api/contests/[id]/route.ts','utf8');
if(!s.includes('function isSameOrigin')){
  const marker="export async function GET(";
  const idx=s.indexOf(marker);
  const insert=`function isSameOrigin(request: Request) {\n  const origin = request.headers.get(\"origin\");\n  const host = request.headers.get(\"host\");\n  if (!origin || !host) return false;\n  try { return new URL(origin).host === host; } catch { return false; }\n}\n\n`;
  s = s.slice(0,idx)+insert+s.slice(idx);
}
// register POST
s = s.replace("export async function POST(\n  request: Request,\n  context: { params: Promise<{ id: string }> },\n) {\n  const user = await getCurrentUser();", "export async function POST(\n  request: Request,\n  context: { params: Promise<{ id: string }> },\n) {\n  if (!isSameOrigin(request)) {\n    return NextResponse.json({ error: \"Yêu cầu không hợp lệ (same-origin).\" }, { status: 403 });\n  }\n  const user = await getCurrentUser();");
// PATCH
s = s.replace("export async function PATCH(\n  request: Request,\n  context: { params: Promise<{ id: string }> },\n) {\n  const user = await getCurrentUser();", "export async function PATCH(\n  request: Request,\n  context: { params: Promise<{ id: string }> },\n) {\n  if (!isSameOrigin(request)) {\n    return NextResponse.json({ error: \"Yêu cầu không hợp lệ (same-origin).\" }, { status: 403 });\n  }\n  const user = await getCurrentUser();");
fs.writeFileSync('src/app/api/contests/[id]/route.ts', s);
console.log('ok');
