const fs=require('fs');
let s=fs.readFileSync('src/app/api/submissions/route.ts','utf8');
const old=`export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "C?n dang nh?p d? n?p b�i." }, { status: 401 });
  }`;
const neu=`function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ (same-origin)." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để nộp bài." }, { status: 401 });
  }`;
if(!s.includes(old)){ console.log('NOT FOUND'); process.exit(1); }
fs.writeFileSync('src/app/api/submissions/route.ts', s.replace(old, neu));
console.log('ok');
