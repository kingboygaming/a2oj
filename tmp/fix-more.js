const fs=require('fs');
for (const file of ['src/app/api/contests/route.ts','src/app/api/contests/[id]/password/route.ts']) {
  let s=fs.readFileSync(file,'utf8');
  if(!s.includes('function isSameOrigin')){
    const idx=s.indexOf('export async function POST');
    const insert=`function isSameOrigin(request: Request) {\n  const origin = request.headers.get("origin");\n  const host = request.headers.get("host");\n  if (!origin || !host) return false;\n  try { return new URL(origin).host === host; } catch { return false; }\n}\n\n`;
    s=s.slice(0,idx)+insert+s.slice(idx);
  }
  s=s.replace(/export async function POST\(([^)]*)\) \{\n  const /, (m,p1)=>`export async function POST(${p1}) {\n  if (!isSameOrigin(request)) {\n    return NextResponse.json({ error: "Yêu cầu không hợp lệ (same-origin)." }, { status: 403 });\n  }\n  const `);
  fs.writeFileSync(file,s);
  console.log(file,'ok');
}
