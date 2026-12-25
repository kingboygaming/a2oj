# A2OJ Phase 15 - Stage 5.1 Human Browser E2E Guide

## Status
**READY FOR HUMAN EXECUTION** (AI prepared guide/env instructions only; no human actions performed by AI)

## Scope
Close Stage 5 blocker: confirm login form submit and progress toggle by real human browser interaction, with reload persistence, on an isolated temp DB. No production DB. No JS dispatch/API substitution for real clicks.

## Preconditions (must hold)
- Work on `D:\a2clttoj` (dirty working tree preserved).
- No production DB. Do NOT use `.env` DB target.
- Temp DB only under `D:\a2clttoj\tmp\`.
- Judge pipeline untouched.
- Human tester performs login typing/click and toggle click themselves.

## 1) Prepare isolated environment (PowerShell)

```powershell
Set-Location D:\a2clttoj
$db = "tmp/phase15-stage5-1.db"
$url = "file:./$db"
Remove-Item -Force -ErrorAction SilentlyContinue $db,"$db-journal","tmp/phase15-stage5-1-ids.json","tmp/phase15-stage5-1-seed.js","tmp/phase15-stage5-1-dev.log"
$env:DATABASE_URL = $url
npx prisma db push --schema prisma/schema.prisma --skip-generate --accept-data-loss
```

Create seed script `tmp/phase15-stage5-1-seed.js` (local temp only) with this content:

```js
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient({ datasources: { db: { url: 'file:./tmp/phase15-stage5-1.db' } } });
(async () => {
  const hash = await bcrypt.hash('Test1234!', 10);
  const admin = await prisma.user.create({data:{username:'admin_s51',displayName:'Admin S51',passwordHash:hash,role:'ADMIN'}});
  const teacher = await prisma.user.create({data:{username:'teacher_s51',displayName:'Teacher S51',passwordHash:hash,role:'TEACHER'}});
  const student = await prisma.user.create({data:{username:'student_s51',displayName:'Student S51',passwordHash:hash,role:'STUDENT'}});
  const p1 = await prisma.problem.create({data:{slug:'sum-a-b-s51',title:'Sum A+B S51',statement:'Input A B. Output A+B.',difficulty:'EASY',published:true,authorId:admin.id}});
  const contest = await prisma.contest.create({data:{slug:'hk2-s51',title:'Contest HK2 S51',description:'test',startAt:new Date(Date.now()-3600000),endAt:new Date(Date.now()+3600000),authorId:teacher.id}});
  const track = await prisma.studyTrack.create({data:{slug:'track-s51',title:'Track S51',description:'d',published:true,createdById:teacher.id}});
  const assignment = await prisma.weeklyAssignment.create({data:{trackId:track.id,title:'Week 1',weekNumber:1,published:true,createdById:teacher.id,contestId:contest.id}});
  const ap = await prisma.assignmentProblem.create({data:{assignmentId:assignment.id,problemId:p1.id,order:1,required:true}});
  fs.writeFileSync('tmp/phase15-stage5-1-ids.json', JSON.stringify({admin:admin.id,teacher:teacher.id,student:student.id,track:track.slug,ap:ap.id}));
  console.log('seeded');
  await prisma.$disconnect();
})().catch(async(e)=>{ console.error(e); try{await prisma.$disconnect();}catch{} process.exit(1); });
```

Run seed:

```powershell
$env:DATABASE_URL = "file:./tmp/phase15-stage5-1.db"
node tmp/phase15-stage5-1-seed.js
```

Start app (isolated DB, mock judge):

```powershell
$env:DATABASE_URL = "file:./tmp/phase15-stage5-1.db"
$env:JUDGE_MODE = "mock"
npx next dev -p 3199
```

Open: `http://localhost:3199/login`

## 2) Test accounts (local temp DB only)
- Teacher: `teacher_s51` / `Test1234!`
- Student: `student_s51` / `Test1234!`

These are disposable local test credentials for the temp DB only. Do not use production accounts. AI must not ask user for real passwords.

## 3) Human test script (manual only)

Record: tester name/role, timestamp, browser+version, screenshots, and observed URL/DB state.

### Test 1 — Teacher login (real interaction)
1. Open `http://localhost:3199/login`.
2. Manually type username `teacher_s51`.
3. Manually type password `Test1234!`.
4. Click `Đăng nhập` with mouse (or press Enter) as a real user action.
5. Expected: redirect to home/dashboard; session valid; header/nav shows logged-in state.
6. Evidence: screenshot after submit + final URL.

### Test 2 — Teacher access
1. Open `http://localhost:3199/study/manage`.
2. Expected: management page loads (not 404/not login redirect).
3. Open track `Track S51` / `/study/track-s51`.
4. Expected: track detail loads; report section visible for track creator.
5. Evidence: screenshots of manage page and track/report.

### Test 3 — Student login + scope
1. Log out.
2. Manually log in as `student_s51` (real typing + real click/Enter).
3. Open `/study/track-s51`.
4. Expected: assignment visible, no "Quản lý"/manage controls, no report section.
5. Open `/study/manage` directly.
6. Expected: access denied (404/notFound page as implemented).
7. Evidence: screenshots.

### Test 4 — Progress toggle (real click + persistence)
1. As student on `/study/track-s51`, locate the assignment problem row/button.
2. Click `Đánh dấu xong` with a real mouse click.
3. Expected: UI changes to completed state (`Bỏ đánh dấu`/completed indicator) and network shows POST `/api/study/progress` 200.
4. Reload the page (F5 / browser reload).
5. Expected: completed state persists after reload.
6. Optional DB check (read-only query on temp DB): one `StudentProgress` row for student+assignmentProblem.
7. Evidence: before-click screenshot, after-click screenshot, after-reload screenshot, network/log note.

## 4) If failure occurs
Capture before any fix:
- exact steps, URL, account role
- screenshot/video
- browser console errors
- server log lines (`tmp/phase15-stage5-1-dev.log` if redirected)
- DB state (temp DB only)

Classify root cause:
- real app bug / browser automation artifact / env config / test data.

Only fix after reproduction evidence. Re-run related regression after fix.

## 5) Cleanup (after human test)
Stop dev server, then remove only Stage 5.1 temp artifacts:

```powershell
Remove-Item -Force -ErrorAction SilentlyContinue tmp/phase15-stage5-1.db,tmp/phase15-stage5-1.db-journal,tmp/phase15-stage5-1-ids.json,tmp/phase15-stage5-1-seed.js,tmp/phase15-stage5-1-dev.log
```

Do not delete unrelated files.
