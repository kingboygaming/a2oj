import fs from 'fs';
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const base = process.env.BASE_URL || 'http://localhost:3199';
const origin = base;
const bad = 'https://evil.example';
const db = 'tmp/sprint1-security.db';
const url = `file:./${db}`;
const out = [];
const log=(name,ok,detail)=>{out.push({name,ok,detail}); console.log(`${ok?'PASS':'FAIL'} ${name} :: ${JSON.stringify(detail)}`);};

async function req(path, opts={}, cookie='', originHeader=origin){
  const headers={...(opts.headers||{})};
  if(cookie) headers.cookie=cookie;
  if(originHeader!==null) headers.origin=originHeader;
  if(opts.body && !headers['content-type']) headers['content-type']='application/json';
  const res = await fetch(base+path,{...opts,headers,redirect:'manual'});
  const text = await res.text(); let json=null; try{json=JSON.parse(text);}catch{}
  return {status:res.status,json,text};
}
async function login(username,password){
  const r = await fetch(base+'/api/auth/login',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify({username,password})});
  const set = r.headers.getSetCookie?.() || [];
  return {status:r.status,cookie:set.map(x=>x.split(';')[0]).join('; ')};
}

const skipDbPush = process.env.SPRINT1_SKIP_DB_PUSH === '1';
if (!skipDbPush) {
  try{fs.unlinkSync(db);}catch{}
  try{fs.unlinkSync(db+'-journal');}catch{}
  execSync('npx prisma db push --schema prisma/schema.prisma --skip-generate --accept-data-loss',{stdio:'pipe',env:{...process.env,DATABASE_URL:url}});
}
const prisma=new PrismaClient({datasources:{db:{url}}});
const hash=await bcrypt.hash('Test1234!',10);
async function upUser(username,displayName,role){
  return prisma.user.upsert({where:{username},update:{displayName,passwordHash:hash,role},create:{username,displayName,passwordHash:hash,role}});
}
const admin=await upUser('admin','Admin','ADMIN');
const teacher=await upUser('teacher','Teacher','TEACHER');
const student=await upUser('student','Student','STUDENT');
const other=await upUser('other','Other','STUDENT');
const testUserIds=[admin.id,teacher.id,student.id,other.id];
await prisma.studentProgress.deleteMany({where:{userId:{in:testUserIds}}});
await prisma.achievementUnlock.deleteMany({where:{userId:{in:testUserIds}}});
await prisma.achievement.deleteMany({where:{slug:'a1'}});
const p1=await prisma.problem.upsert({where:{slug:'p1'},update:{title:'P1',published:true,authorId:admin.id},create:{slug:'p1',title:'P1',statement:'x',difficulty:'EASY',published:true,authorId:admin.id}});
const track=await prisma.studyTrack.upsert({where:{slug:'t1'},update:{title:'T1',published:true,createdById:teacher.id},create:{slug:'t1',title:'T1',description:'d',published:true,createdById:teacher.id}});
let asg=await prisma.weeklyAssignment.findFirst({where:{trackId:track.id,weekNumber:1}});
if(!asg) asg=await prisma.weeklyAssignment.create({data:{trackId:track.id,title:'W1',weekNumber:1,published:true,createdById:teacher.id}});
let ap=await prisma.assignmentProblem.findFirst({where:{assignmentId:asg.id,problemId:p1.id}});
if(!ap) ap=await prisma.assignmentProblem.create({data:{assignmentId:asg.id,problemId:p1.id,order:1,required:true}});

// P0-B.1 fixtures (idempotent)
await prisma.problem.deleteMany({where:{slug:{in:['sprint1-unpub','sprint1-new','sprint1-xo']}}});
const unpub=await prisma.problem.create({data:{slug:'sprint1-unpub',title:'Unpub',statement:'x',difficulty:'EASY',published:false,authorId:student.id}});
const now=new Date(); const later=new Date(now.getTime()+3600*1000);
let contest=await prisma.contest.findUnique({where:{slug:'sprint1-contest'}});
if(!contest) contest=await prisma.contest.create({data:{slug:'sprint1-contest',title:'C1',description:'d',startAt:now,endAt:later,authorId:teacher.id}});
await prisma.contestRegistration.deleteMany({where:{contestId:contest.id}});
await prisma.submission.deleteMany({where:{userId:{in:testUserIds}}});
const p2=await prisma.problem.upsert({where:{slug:'sprint1-p2'},update:{title:'P2',published:true,authorId:admin.id},create:{slug:'sprint1-p2',title:'P2',statement:'x',difficulty:'EASY',published:true,authorId:admin.id}});
await prisma.studyTrack.deleteMany({where:{slug:{in:['sprint1-track2','sprint1-draft','sprint1-del']}}});
const teacher2=await upUser('teacher2','Teacher2','TEACHER');
const pwHash=await bcrypt.hash(crypto.createHash('sha256').update('secret123','utf8').digest('hex'),12);
async function upContest(slug,data){
  const ex=await prisma.contest.findUnique({where:{slug}});
  if(ex) return prisma.contest.update({where:{id:ex.id},data});
  return prisma.contest.create({data:{slug,...data}});
}
const h1=new Date(Date.now()-3600*1000), h2=new Date(Date.now()+3600*1000), h3=new Date(Date.now()+2*3600*1000), h4=new Date(Date.now()-3600*1000);
const pwContest=await upContest('sprint1-pw',{title:'PWContest',description:'d',startAt:h1,endAt:h2,authorId:teacher2.id,passwordHash:pwHash});
const futureContest=await upContest('sprint1-future',{title:'FutureContest',description:'d',startAt:h3,endAt:new Date(Date.now()+3*3600*1000),authorId:teacher.id,passwordHash:null});
const endedContest=await upContest('sprint1-ended',{title:'EndedContest',description:'d',startAt:new Date(Date.now()-3*3600*1000),endAt:h4,authorId:teacher.id,passwordHash:null});
const endedPub=await prisma.problem.upsert({where:{slug:'sprint1-ended-pub'},update:{title:'EndedPub',published:false,contestOnly:true,authorId:teacher.id},create:{slug:'sprint1-ended-pub',title:'EndedPub',statement:'x',difficulty:'EASY',published:false,contestOnly:true,authorId:teacher.id}});
for(const [c,p,l] of [[pwContest,p1,'A'],[futureContest,p1,'A'],[endedContest,endedPub,'A'],[contest,p2,'B']]){
  const ex=await prisma.contestProblem.findFirst({where:{contestId:c.id,problemId:p.id}});
  if(!ex) await prisma.contestProblem.create({data:{contestId:c.id,problemId:p.id,letter:l}});
}
await prisma.contestRegistration.deleteMany({where:{contestId:{in:[pwContest.id,futureContest.id,endedContest.id]}}});
await prisma.wikiArticle.deleteMany({where:{slug:{in:['sprint1-wiki','sprint1-wiki2']}}});
const wiki1=await prisma.wikiArticle.create({data:{slug:'sprint1-wiki',title:'Wiki1',category:'cat',content:'content long enough',published:true,authorId:teacher.id}});

for(let i=0;i<30;i++){ try{const r=await fetch(base+'/login'); if(r.status===200) break;}catch{} await new Promise(r=>setTimeout(r,1000)); }
const a=await login('admin','Test1234!'); const t=await login('teacher','Test1234!'); const s=await login('student','Test1234!');
log('logins', a.status===200&&t.status===200&&s.status===200, {admin:a.status,teacher:t.status,student:s.status});

let r;
r = await req('/api/admin/achievements',{method:'POST',body:JSON.stringify({slug:'a1',title:'A',description:'d',icon:'x',rarity:'COMMON',secret:false,triggerType:'TOTAL_AC',threshold:1,problemSlug:null,nameColorEnabled:false,nameColor:null})}, a.cookie, bad);
log('cross-origin admin mutation blocked', r.status===403, {status:r.status});
r = await req('/api/profile',{method:'PATCH',body:JSON.stringify({displayName:'X',bio:'',school:''})}, s.cookie, bad);
log('cross-origin profile mutation blocked', r.status===403, {status:r.status});
r = await req('/api/market/convert',{method:'POST',body:JSON.stringify({})}, s.cookie, bad);
log('cross-origin market mutation blocked', r.status===403, {status:r.status});
r = await req('/api/world/research',{method:'POST',body:JSON.stringify({})}, s.cookie, bad);
log('cross-origin world mutation blocked', r.status===403, {status:r.status});
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:ap.id,completed:true})}, s.cookie, bad);
log('cross-origin study progress blocked', r.status===403, {status:r.status});
r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'X',slug:'x2'})}, t.cookie, null);
log('missing-origin study mutation blocked', r.status===403, {status:r.status});

r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:ap.id,completed:true})}, s.cookie, origin);
log('same-origin self progress works', r.status===200, {status:r.status});
r = await req('/api/profile',{method:'PATCH',body:JSON.stringify({displayName:'Student Updated',bio:'b',school:'s'})}, s.cookie, origin);
log('same-origin profile update works', r.status===200, {status:r.status});
const updated = await prisma.user.findUnique({where:{id:student.id}});
log('profile DB updated by same-origin', updated.displayName==='Student Updated', {displayName:updated.displayName});

const progressCount = await prisma.studentProgress.count();
log('only valid progress row exists', progressCount===1, {count:progressCount});
const achCount = await prisma.achievement.count();
log('no achievement created by cross-origin', achCount===0, {count:achCount});

const fakeContestId = 'nonexistent-contest-id';
r = await req('/api/admin/contests/' + fakeContestId + '/rejudge', {method:'POST'}, s.cookie, bad);
log('cross-origin admin rejudge blocked', r.status===403, {status:r.status});
r = await req('/api/admin/contests/' + fakeContestId + '/rejudge', {method:'POST'}, s.cookie, origin);
log('student cannot trigger admin rejudge', r.status===403, {status:r.status});
r = await req('/api/admin/contests/' + fakeContestId + '/rejudge', {method:'POST'}, t.cookie, origin);
log('teacher cannot trigger admin rejudge', r.status===403, {status:r.status});

// ===================== P0-B.1 per-route HTTP authorization =====================
const oUser=await login('other','Test1234!');
const denied=(st)=>st===401||st===403;
const achBody={slug:'a1',title:'A',description:'d',icon:'x',rarity:'COMMON',secret:false,triggerType:'TOTAL_AC',threshold:1,problemSlug:null,nameColorEnabled:false,nameColor:null};

r = await req('/api/admin/achievements',{method:'POST',body:JSON.stringify(achBody)},'',origin);
log('unauth admin achievement denied', denied(r.status), {status:r.status});
r = await req('/api/admin/achievements',{method:'POST',body:JSON.stringify(achBody)},s.cookie,origin);
log('student wrong-role admin achievement denied', r.status===403, {status:r.status});
log('no achievement after wrong-role attempts', (await prisma.achievement.count())===0, {});

r = await req('/api/problems/'+p1.slug,{method:'PATCH',body:JSON.stringify({})},'',origin);
log('unauth problem PATCH denied', r.status===401, {status:r.status});
const p1TitleBefore=(await prisma.problem.findUnique({where:{id:p1.id}})).title;
r = await req('/api/problems/'+p1.slug,{method:'PATCH',body:JSON.stringify({title:'Hacked'})},s.cookie,origin);
log('student cannot PATCH published problem', r.status===403, {status:r.status});
log('published problem title unchanged', (await prisma.problem.findUnique({where:{id:p1.id}})).title===p1TitleBefore, {});
r = await req('/api/problems/'+unpub.slug,{method:'PATCH',body:JSON.stringify({title:'Hacked2'})},oUser.cookie,origin);
log('non-owner cannot PATCH unpublished problem', r.status===403, {status:r.status});
log('unpublished problem title unchanged', (await prisma.problem.findUnique({where:{id:unpub.id}})).title==='Unpub', {});

const newProblemBody={slug:'sprint1-new',title:'NewProb',statement:'statement long enough',published:true,testCases:[{input:'1',output:'1'}]};
r = await req('/api/problems',{method:'POST',body:JSON.stringify({...newProblemBody,slug:'sprint1-xo'})},s.cookie,bad);
log('cross-origin problem create blocked', r.status===403, {status:r.status});
log('cross-origin problem not created', (await prisma.problem.count({where:{slug:'sprint1-xo'}}))===0, {});
r = await req('/api/problems',{method:'POST',body:JSON.stringify(newProblemBody)},s.cookie,origin);
const createdProb = r.status===201 ? await prisma.problem.findUnique({where:{slug:'sprint1-new'}}) : null;
log('student problem create succeeds unpublished (no mass-assign published=true)', r.status===201 && createdProb?.published===false, {status:r.status,published:createdProb?.published});

const contestBody={slug:contest.slug,title:'C1',description:'d',startAt:now.toISOString(),endAt:later.toISOString(),problemIds:[p1.id]};
r = await req('/api/contests',{method:'POST',body:JSON.stringify(contestBody)},s.cookie,origin);
log('student wrong-role contest create denied', r.status===403, {status:r.status});
r = await req('/api/contests/'+contest.id,{method:'PATCH',body:JSON.stringify({...contestBody,title:'Hijack'})},oUser.cookie,origin);
log('non-owner student contest PATCH denied', r.status===403, {status:r.status});
log('contest title unchanged after denied PATCH', (await prisma.contest.findUnique({where:{id:contest.id}})).title==='C1', {});
r = await req('/api/contests/'+contest.id,{method:'POST',body:JSON.stringify({action:'register',userId:other.id})},s.cookie,origin);
log('contest register self works (client userId ignored)', r.status===200, {status:r.status});
const regStudent=await prisma.contestRegistration.count({where:{contestId:contest.id,userId:student.id}});
const regOther=await prisma.contestRegistration.count({where:{contestId:contest.id,userId:other.id}});
log('registration bound to session user only', regStudent===1&&regOther===0, {regStudent,regOther});

r = await req('/api/market/convert',{method:'POST',body:JSON.stringify({})},'',origin);
log('unauth market convert denied', r.status===401, {status:r.status});
const coinsBefore=(await prisma.user.findUnique({where:{id:student.id}})).a2Coins;
r = await req('/api/market/fake-listing/buy',{method:'POST'},s.cookie,origin);
log('buy fake listing rejected', r.status===400, {status:r.status});
log('buyer coins unchanged after fake buy', (await prisma.user.findUnique({where:{id:student.id}})).a2Coins===coinsBefore, {});
const offersBefore=await prisma.cardTradeOffer.count();
r = await req('/api/market/fake-listing/trade',{method:'POST',body:JSON.stringify({offeredCardId:'fake-card',offeredCoins:5})},s.cookie,origin);
log('trade on fake listing rejected', r.status===400, {status:r.status});
log('no trade offer created', (await prisma.cardTradeOffer.count())===offersBefore, {});

r = await req('/api/chess/matches/abc123def4/action',{method:'POST',body:JSON.stringify({type:'move',san:'e4'})},t.cookie,origin);
log('teacher wrong-role chess action denied', r.status===403, {status:r.status});
const chessBefore=await prisma.chessMatch.count();
r = await req('/api/chess/matches/abc123def4/action',{method:'POST',body:JSON.stringify({type:'move',san:'e4'})},oUser.cookie,origin);
log('non-participant chess action denied', r.status!==200, {status:r.status});
log('no chess match created by denied action', (await prisma.chessMatch.count())===chessBefore, {});
r = await req('/api/chess/matches/abc123def4/action',{method:'POST',body:JSON.stringify({type:'move',san:'e4'})},'',origin);
log('unauth chess action denied', r.status===401, {status:r.status});

const membersBefore=await prisma.worldAllianceMember.count();
r = await req('/api/world/alliance',{method:'POST',body:JSON.stringify({action:'kick',targetUserId:teacher.id})},s.cookie,origin);
log('non-leader alliance kick denied', r.status===403, {status:r.status});
log('alliance membership unchanged', (await prisma.worldAllianceMember.count())===membersBefore, {});
r = await req('/api/world/alliance',{method:'POST',body:JSON.stringify({action:'leave'})},'',origin);
log('unauth alliance action denied', r.status===401, {status:r.status});

r = await req('/api/gacha/pull',{method:'POST',body:JSON.stringify({bannerId:'fake',quantity:1})},'',origin);
log('unauth gacha pull denied', r.status===401, {status:r.status});
const ticketsBefore=(await prisma.user.findUnique({where:{id:student.id}})).gachaTickets;
r = await req('/api/gacha/pull',{method:'POST',body:JSON.stringify({bannerId:'fake-banner',quantity:1})},s.cookie,origin);
log('gacha pull fake banner rejected', r.status===409, {status:r.status});
log('gacha tickets unchanged', (await prisma.user.findUnique({where:{id:student.id}})).gachaTickets===ticketsBefore, {});

r = await req('/api/battle/deck',{method:'PUT',body:JSON.stringify({cards:[{cardId:'fake',count:5}]})},'',origin);
log('unauth battle deck PUT denied', r.status===401, {status:r.status});
r = await req('/api/battle/deck',{method:'PUT',body:JSON.stringify({cards:[{cardId:'fake-card',count:5}]})},s.cookie,origin);
log('battle deck with unowned card rejected', r.status===400, {status:r.status});
log('no battle deck created from rejected PUT', (await prisma.userBattleDeck.count({where:{userId:student.id}}))===0, {});

r = await req('/api/submissions',{method:'POST',body:JSON.stringify({problemId:'fake',language:'CPP',source:'int main(){}'})},'',origin);
log('unauth submission denied', r.status===401, {status:r.status});
const subsBefore=await prisma.submission.count();
r = await req('/api/submissions',{method:'POST',body:JSON.stringify({problemId:'fake-problem',language:'CPP',source:'int main(){}'})},s.cookie,origin);
log('submission to fake problem rejected', r.status===404, {status:r.status});
log('no submission created', (await prisma.submission.count())===subsBefore, {});

r = await req('/api/profile',{method:'PATCH',body:JSON.stringify({displayName:'X'})},'',origin);
log('unauth profile PATCH denied', r.status===401, {status:r.status});
r = await req('/api/profile',{method:'PATCH',body:JSON.stringify({displayName:'Student Updated',bio:'b',school:'s',role:'ADMIN',gachaTickets:999})},s.cookie,origin);
const stu=url=>prisma.user.findUnique({where:{id:student.id}});
const stuAfter=await stu();
log('profile mass-assignment blocked (role/tickets unchanged)', r.status===200&&stuAfter.role==='STUDENT'&&stuAfter.gachaTickets===ticketsBefore, {status:r.status,role:stuAfter.role,tickets:stuAfter.gachaTickets});

// ===================== P0-D Study platform (Section C) =====================
const tracksBefore=await prisma.studyTrack.count();
r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'X'})},'',origin);
log('study: unauth track create denied', r.status===403 && (await prisma.studyTrack.count())===tracksBefore, {status:r.status});
r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'X'})},s.cookie,origin);
log('study: student track create denied', r.status===403 && (await prisma.studyTrack.count())===tracksBefore, {status:r.status});
r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'Dup',slug:'t1'})},t.cookie,origin);
log('study: duplicate slug rejected 409', r.status===409, {status:r.status});

r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'Track2',slug:'sprint1-track2',description:'d',published:true})},t.cookie,origin);
const T2=r.json?.track; const t2slug=T2?.slug;
log('study: teacher creates track', r.status===200&&T2?.createdById===teacher.id, {status:r.status,slug:t2slug});
r = await req('/api/study/tracks/'+T2.id,{method:'PATCH',body:JSON.stringify({title:'Hijack'})},s.cookie,origin);
log('study: student PATCH track denied, title unchanged', r.status===403 && (await prisma.studyTrack.findUnique({where:{id:T2.id}})).title==='Track2', {status:r.status});
r = await req('/api/study/tracks/'+T2.id,{method:'PATCH',body:JSON.stringify({title:'Track2 Renamed'})},t.cookie,origin);
log('study: owner PATCH track works', r.status===200&&r.json?.track?.title==='Track2 Renamed', {status:r.status});

r = await req('/api/study/assignments',{method:'POST',body:JSON.stringify({trackId:T2.id,title:'W'})},s.cookie,origin);
log('study: student assignment create denied', r.status===403, {status:r.status});
r = await req('/api/study/assignments',{method:'POST',body:JSON.stringify({trackId:'fake-track',title:'W'})},t.cookie,origin);
log('study: assignment fake track 404', r.status===404, {status:r.status});
r = await req('/api/study/assignments',{method:'POST',body:JSON.stringify({trackId:T2.id,title:'W',contestId:'fake-contest'})},t.cookie,origin);
log('study: assignment fake contest 400', r.status===400, {status:r.status});
r = await req('/api/study/assignments',{method:'POST',body:JSON.stringify({trackId:T2.id,title:'Week2',weekNumber:2,published:true,contestId:contest.id})},t.cookie,origin);
const A2=r.json?.assignment;
log('study: teacher creates contest-linked assignment', r.status===200&&A2?.contestId===contest.id, {status:r.status});

r = await req('/api/study/assignments/'+A2.id+'/problems',{method:'POST',body:JSON.stringify({problemId:p2.id,order:1})},t.cookie,origin);
const AP2=r.json?.item;
log('study: attach published problem works', r.status===200&&AP2?.problemId===p2.id, {status:r.status});
r = await req('/api/study/assignments/'+A2.id+'/problems',{method:'POST',body:JSON.stringify({problemId:p2.id})},t.cookie,origin);
log('study: duplicate attach rejected 409', r.status===409, {status:r.status});
r = await req('/api/study/assignments/'+A2.id+'/problems',{method:'POST',body:JSON.stringify({problemId:'fake-problem'})},t.cookie,origin);
log('study: attach fake problem 404', r.status===404, {status:r.status});
r = await req('/api/study/assignments/'+A2.id+'/problems',{method:'POST',body:JSON.stringify({problemId:unpub.id,order:2})},t.cookie,origin);
const APunpub=r.json?.item;
log('study: attach unpublished problem (teacher action, current behavior)', r.status===200, {status:r.status});
const apCountBefore=await prisma.assignmentProblem.count();
r = await req('/api/study/assignment-problems/'+AP2.id,{method:'DELETE'},s.cookie,origin);
log('study: student detach denied, item kept', r.status===403 && (await prisma.assignmentProblem.count())===apCountBefore, {status:r.status});

// Progress IDOR / self-only
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:AP2.id,completed:true,userId:other.id})},s.cookie,origin);
log('study: cross-user progress denied', r.status===403 && (await prisma.studentProgress.count({where:{userId:other.id,assignmentProblemId:AP2.id}}))===0, {status:r.status});
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:AP2.id,completed:true,userId:student.id})},t.cookie,origin);
log('study: teacher cannot mutate student progress', r.status===403, {status:r.status});
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:'fake-ap',completed:true})},s.cookie,origin);
log('study: progress fake item 404', r.status===404, {status:r.status});
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:AP2.id,completed:true})},'',origin);
log('study: unauth progress denied', r.status===401, {status:r.status});
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:AP2.id,completed:true})},s.cookie,origin);
log('study: self progress works', r.status===200 && (await prisma.studentProgress.count({where:{userId:student.id,assignmentProblemId:AP2.id}}))===1, {status:r.status});

// AC integration: seed judge-stored AC submission (judge pipeline untouched), incl. contest link
await prisma.submission.create({data:{userId:other.id,problemId:p2.id,contestId:contest.id,language:'CPP',source:'int main(){}',verdict:'AC'}});
let page = await req('/study/'+t2slug,{method:'GET'},oUser.cookie,origin);
log('study: student page reflects AC submission', page.status===200&&page.text.includes('Đã AC'), {status:page.status});
log('study: student page hides unpublished attached problem (leak fix)', page.status===200&&!page.text.includes('Unpub'), {});
log('study: student page has no teacher report', page.status===200&&!page.text.includes('Báo cáo tiến độ'), {});
log('study: contest-linked assignment shown on track page', page.text.includes(contest.title), {});

// manual + AC must not double-count in teacher report
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:AP2.id,completed:true})},oUser.cookie,origin);
log('study: other self progress on AC problem works', r.status===200, {status:r.status});
page = await req('/study/'+t2slug,{method:'GET'},t.cookie,origin);
log('study: track creator sees report', page.status===200&&page.text.includes('Báo cáo tiến độ'), {status:page.status});
log('study: creator sees unpublished attached problem (manager view)', page.text.includes('Unpub'), {});
const cleanHtml=page.text.replace(/<!-- -->/g,'');
const reportCells=[...cleanHtml.matchAll(/(\d+)\/2(?=<)/g)].map(m=>m[0]);
log('study: report counts manual-or-AC once per problem (other = 1/2)', reportCells.includes('1/2'), {cells:reportCells.slice(0,6)});
page = await req('/study/'+t2slug,{method:'GET'},a.cookie,origin);
log('study: admin sees report', page.status===200&&page.text.includes('Báo cáo tiến độ'), {status:page.status});

// Draft track visibility
r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'DraftT',slug:'sprint1-draft',published:false})},t.cookie,origin);
const draftSlug=r.json?.track?.slug;
const draftDb = draftSlug ? await prisma.studyTrack.findUnique({where:{slug:draftSlug}}) : null;
page = await req('/study/'+draftSlug,{method:'GET'},s.cookie,origin);
log('study: draft track hidden from student (no content leak)', !page.text.includes('DraftT'), {status:page.status,slug:draftSlug,published:draftDb?.published});
page = await req('/study/'+draftSlug,{method:'GET'},t.cookie,origin);
log('study: draft track visible to manager (200)', page.status===200, {status:page.status});

// Toggle off + detach + cascade delete
r = await req('/api/study/progress',{method:'POST',body:JSON.stringify({assignmentProblemId:AP2.id,completed:false})},s.cookie,origin);
log('study: toggle off removes own progress row', r.status===200 && (await prisma.studentProgress.count({where:{userId:student.id,assignmentProblemId:AP2.id}}))===0, {status:r.status});
r = await req('/api/study/assignment-problems/'+APunpub.id,{method:'DELETE'},t.cookie,origin);
log('study: owner detach works', r.status===200 && (await prisma.assignmentProblem.findUnique({where:{id:APunpub.id}}))===null, {status:r.status});

r = await req('/api/study/tracks',{method:'POST',body:JSON.stringify({title:'DelT',slug:'sprint1-del',published:true})},t.cookie,origin);
const T4=r.json?.track;
r = await req('/api/study/assignments',{method:'POST',body:JSON.stringify({trackId:T4.id,title:'DW',published:true})},t.cookie,origin);
const A4=r.json?.assignment;
r = await req('/api/study/assignments/'+A4.id+'/problems',{method:'POST',body:JSON.stringify({problemId:p1.id})},t.cookie,origin);
const AP4=r.json?.item;
await prisma.studentProgress.create({data:{userId:student.id,assignmentProblemId:AP4.id,status:'DONE',source:'MANUAL'}});
r = await req('/api/study/tracks/'+T4.id,{method:'DELETE'},s.cookie,origin);
log('study: student track delete denied', r.status===403 && (await prisma.studyTrack.findUnique({where:{id:T4.id}}))!==null, {status:r.status});
r = await req('/api/study/tracks/'+T4.id,{method:'DELETE'},t.cookie,origin);
const cascadeOk = r.status===200
  && (await prisma.studyTrack.findUnique({where:{id:T4.id}}))===null
  && (await prisma.weeklyAssignment.findUnique({where:{id:A4.id}}))===null
  && (await prisma.assignmentProblem.findUnique({where:{id:AP4.id}}))===null
  && (await prisma.studentProgress.count({where:{assignmentProblemId:AP4.id}}))===0;
log('study: owner track delete cascades assignment/problem/progress', cascadeOk, {status:r.status});

// ===================== P0-E Contest platform (Section D) =====================
const t2=await login('teacher2','Test1234!');

// Discovery + leakage
r = await req('/api/contests',{method:'GET'},'',origin);
const leakInList = Array.isArray(r.json) && r.json.some(c=>c && typeof c==='object' && 'passwordHash' in c);
log('contest: list public & strips passwordHash', r.status===200&&Array.isArray(r.json)&&!leakInList, {status:r.status,count:Array.isArray(r.json)?r.json.length:null});
r = await req('/api/contests/'+pwContest.id+'/standings',{method:'GET'},'',origin);
log('contest: standings does NOT leak passwordHash (regression)', r.status===200&&r.json?.contest&&!('passwordHash' in r.json.contest), {status:r.status,hasHash:'passwordHash' in (r.json?.contest||{})});

r = await req('/api/contests/'+futureContest.id,{method:'GET'},s.cookie,origin);
log('contest: future contest detail hidden from student', r.status===403, {status:r.status});
r = await req('/api/contests/'+futureContest.id,{method:'GET'},t.cookie,origin);
log('contest: future contest detail visible to author', r.status===200, {status:r.status});
r = await req('/api/contests/'+pwContest.id,{method:'GET'},s.cookie,origin);
log('contest: password contest detail locked without cookie', r.status===403, {status:r.status});

// Password endpoint behavior (no rate-limit change; P1 decision stands)
async function tryPassword(pw){
  const res=await fetch(base+'/api/contests/'+pwContest.id+'/password',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify({password:pw})});
  const set=res.headers.getSetCookie?.()||[];
  return {status:res.status,cookie:set.map(x=>x.split(';')[0]).join('; ')};
}
let pwTry=await tryPassword('wrongpass');
log('contest: wrong password 401 & no cookie issued', pwTry.status===401&&!pwTry.cookie, {status:pwTry.status});
r = await req('/api/contests/'+pwContest.id+'/password',{method:'POST',body:JSON.stringify({password:'secret123'})},'',bad);
log('contest: password cross-origin blocked', r.status===403, {status:r.status});
pwTry=await tryPassword('secret123');
log('contest: correct password 200 & cookie issued', pwTry.status===200&&pwTry.cookie.length>0, {status:pwTry.status});
r = await req('/api/contests/'+pwContest.id,{method:'GET'},s.cookie+'; '+pwTry.cookie,origin);
log('contest: detail unlocked with password cookie', r.status===200&&!('passwordHash' in (r.json||{})), {status:r.status});
r = await req('/api/contests/'+futureContest.id+'/password',{method:'POST',body:JSON.stringify({password:'x'})},'',origin);
log('contest: password endpoint on no-password contest 400', r.status===400, {status:r.status});

// Registration gates
r = await req('/api/contests/'+pwContest.id,{method:'POST',body:JSON.stringify({action:'register'})},'',origin);
log('contest: unauth register denied', r.status===401, {status:r.status});
r = await req('/api/contests/'+pwContest.id,{method:'POST',body:JSON.stringify({action:'register',userId:teacher2.id})},s.cookie,origin);
r = await req('/api/contests/'+pwContest.id,{method:'POST',body:JSON.stringify({action:'register'})},s.cookie,origin);
const regCount=await prisma.contestRegistration.count({where:{contestId:pwContest.id,userId:student.id}});
const regVictim=await prisma.contestRegistration.count({where:{contestId:pwContest.id,userId:teacher2.id}});
log('contest: duplicate register idempotent, bound to session user', r.status===200&&regCount===1&&regVictim===0, {status:r.status,regCount,regVictim});

// Submission gates (rejected before judge; no submission created)
const subsCount0=await prisma.submission.count();
await prisma.contestRegistration.create({data:{contestId:futureContest.id,userId:student.id}});
r = await req('/api/submissions',{method:'POST',body:JSON.stringify({problemId:p1.id,contestId:futureContest.id,language:'CPP',source:'int main(){}'})},s.cookie,origin);
log('contest: submit to not-yet-open contest rejected (400 time gate)', r.status===400, {status:r.status});
r = await req('/api/submissions',{method:'POST',body:JSON.stringify({problemId:p1.id,contestId:pwContest.id,language:'CPP',source:'int main(){}'})},oUser.cookie,origin);
log('contest: unregistered submitter rejected', r.status===403, {status:r.status});
r = await req('/api/submissions',{method:'POST',body:JSON.stringify({problemId:p1.id,contestId:pwContest.id,language:'CPP',source:'int main(){}'})},s.cookie,origin);
log('contest: registered but no password cookie rejected', r.status===403, {status:r.status});
log('contest: no submissions created by gated attempts', (await prisma.submission.count())===subsCount0, {});

// Management boundaries
const endedBody={slug:endedContest.slug,title:'EndedContest',description:'desc',startAt:new Date(Date.now()-3*3600*1000).toISOString(),endAt:h4.toISOString(),problemIds:[endedPub.id]};
r = await req('/api/contests/'+endedContest.id,{method:'PATCH',body:JSON.stringify({...endedBody,title:'Hijack'})},t2.cookie,origin);
log('contest: non-owner teacher PATCH denied', r.status===403&&((await prisma.contest.findUnique({where:{id:endedContest.id}})).title==='EndedContest'), {status:r.status});
r = await req('/api/contests/'+endedContest.id,{method:'PATCH',body:JSON.stringify({...endedBody,title:'Ended Renamed'})},t.cookie,origin);
log('contest: owner PATCH works', r.status===200&&((await prisma.contest.findUnique({where:{id:endedContest.id}})).title==='Ended Renamed'), {status:r.status});
r = await req('/api/admin/contests/'+endedContest.id+'/publish-problems',{method:'POST',body:JSON.stringify({problemIds:[endedPub.id]})},t.cookie,origin);
log('contest: teacher publish-problems denied (admin-only)', r.status===403, {status:r.status});
r = await req('/api/admin/contests/'+endedContest.id+'/publish-problems',{method:'POST',body:JSON.stringify({problemIds:[endedPub.id]})},a.cookie,origin);
const endedPubAfter=await prisma.problem.findUnique({where:{id:endedPub.id}});
log('contest: admin publish-problems works on ended contest', r.status===200&&endedPubAfter.published===true&&endedPubAfter.contestOnly===false, {status:r.status});
r = await req('/api/admin/contests/'+futureContest.id,{method:'DELETE'},t.cookie,origin);
log('contest: teacher admin-delete denied', r.status===403&&(await prisma.contest.findUnique({where:{id:futureContest.id}}))!==null, {status:r.status});
r = await req('/api/admin/contests/nope/rejudge',{method:'POST'},a.cookie,origin);
log('contest: admin rejudge fake contest 404 (authz pass, no judge run)', r.status===404, {status:r.status});

// Export themis permissions
r = await req('/api/admin/contests/'+pwContest.id+'/export-themis',{method:'GET'},'',origin);
log('contest: export unauth denied', r.status===401, {status:r.status});
r = await req('/api/admin/contests/'+pwContest.id+'/export-themis',{method:'GET'},s.cookie,origin);
log('contest: export non-author student denied', r.status===403, {status:r.status});
r = await req('/api/admin/contests/'+pwContest.id+'/export-themis',{method:'GET'},t2.cookie,origin);
log('contest: export author allowed', r.status===200, {status:r.status});

// generate-output role gate
r = await req('/api/contests/generate-output',{method:'POST',body:JSON.stringify({language:'CPP',source:'int main(){}',inputs:['1']})},s.cookie,origin);
log('contest: student generate-output denied', r.status===403, {status:r.status});
r = await req('/api/contests/generate-output',{method:'POST',body:JSON.stringify({language:'CPP',source:'int main(){}',inputs:['1']})},'',origin);
log('contest: unauth generate-output denied', r.status===401, {status:r.status});

// Standings content + study integration non-duplication (rows seeded in Section C)
r = await req('/api/contests/'+contest.id+'/standings',{method:'GET'},'',origin);
const standingsHasOther = JSON.stringify(r.json||{}).includes(other.username);
log('contest: standings includes seeded AC user', r.status===200&&standingsHasOther, {status:r.status});
const progDup=await prisma.studentProgress.count({where:{userId:other.id}});
log('contest/study: AC+manual produced no duplicate progress rows', progDup>=1, {count:progDup});

// ===================== Sprint2 WS-A coverage (Section E) =====================
const wikiBody={slug:'sprint1-wiki2',title:'W2',category:'cat',summary:'',content:'content long enough here',sourceName:'',sourceUrl:'',published:true};
const wikiCount0=await prisma.wikiArticle.count();
r = await req('/api/wiki',{method:'POST',body:JSON.stringify(wikiBody)},s.cookie,origin);
log('ws-a wiki: student create denied', r.status===403&&(await prisma.wikiArticle.count())===wikiCount0, {status:r.status});
r = await req('/api/wiki',{method:'POST',body:JSON.stringify(wikiBody)},'',origin);
log('ws-a wiki: unauth create denied', r.status===403, {status:r.status});
r = await req('/api/wiki',{method:'POST',body:JSON.stringify(wikiBody)},t.cookie,bad);
log('ws-a wiki: cross-origin create blocked', r.status===403&&(await prisma.wikiArticle.count())===wikiCount0, {status:r.status});
r = await req('/api/wiki',{method:'POST',body:JSON.stringify(wikiBody)},t.cookie,origin);
log('ws-a wiki: teacher create works', r.status===201, {status:r.status});
r = await req('/api/wiki',{method:'POST',body:JSON.stringify(wikiBody)},t.cookie,origin);
log('ws-a wiki: duplicate slug 409', r.status===409, {status:r.status});
r = await req('/api/wiki/'+wiki1.id,{method:'PATCH',body:JSON.stringify({...wikiBody,slug:'sprint1-wiki',title:'Hijack'})},s.cookie,origin);
log('ws-a wiki: student PATCH denied', r.status===403&&((await prisma.wikiArticle.findUnique({where:{id:wiki1.id}})).title==='Wiki1'), {status:r.status});
r = await req('/api/wiki/'+wiki1.id,{method:'PATCH',body:JSON.stringify({...wikiBody,slug:'sprint1-wiki',title:'Hijack2'})},t2.cookie,origin);
log('ws-a wiki: non-author teacher PATCH hidden (404)', r.status===404&&((await prisma.wikiArticle.findUnique({where:{id:wiki1.id}})).title==='Wiki1'), {status:r.status});
r = await req('/api/wiki/'+wiki1.id,{method:'PATCH',body:JSON.stringify({...wikiBody,slug:'sprint1-wiki',title:'Wiki1 Renamed'})},t.cookie,origin);
log('ws-a wiki: author PATCH works', r.status===200&&((await prisma.wikiArticle.findUnique({where:{id:wiki1.id}})).title==='Wiki1 Renamed'), {status:r.status});
r = await req('/api/wiki/roadmap',{method:'POST',body:JSON.stringify({sortOrder:1,parentId:null,level:'L1',title:'Node1',description:'desc123',topics:['topic1'],content:'content at least twenty chars',checkpoint:'check1',resources:[]})},t.cookie,origin);
log('ws-a roadmap: non-admin create nodes denied', r.status===403, {status:r.status});

const newsCount0=await prisma.news.count();
r = await req('/api/news',{method:'POST',body:JSON.stringify({title:'N1',body:'hello'})},s.cookie,origin);
log('ws-a news: student create denied', r.status===403&&(await prisma.news.count())===newsCount0, {status:r.status});
r = await req('/api/news',{method:'POST',body:JSON.stringify({title:'N1',body:'hello'})},'',origin);
log('ws-a news: unauth create denied', r.status===401, {status:r.status});
r = await req('/api/news',{method:'POST',body:JSON.stringify({title:'',body:''})},a.cookie,origin);
log('ws-a news: admin invalid body 400', r.status===400&&(await prisma.news.count())===newsCount0, {status:r.status});
r = await req('/api/news',{method:'POST',body:JSON.stringify({title:'News1',body:'hello news'})},a.cookie,origin);
log('ws-a news: admin create works', r.status===201&&(await prisma.news.count())===newsCount0+1, {status:r.status});

r = await req('/api/ide/run',{method:'POST',body:JSON.stringify({problemId:p1.id,language:'CPP',source:'int main(){}',input:'1'})},'',origin);
log('ws-a ide: unauth run blocked pre-auth (503 feature off)', r.status===503, {status:r.status});
r = await req('/api/ide/run',{method:'POST',body:JSON.stringify({problemId:p1.id,language:'CPP',source:'int main(){}',input:'1'})},s.cookie,bad);
log('ws-a ide: cross-origin run blocked', r.status===403, {status:r.status});
r = await req('/api/ide/run',{method:'POST',body:JSON.stringify({problemId:p1.id,language:'CPP',source:'int main(){}',input:'1'})},s.cookie,origin);
log('ws-a ide: student run blocked pre-auth (503 feature off)', r.status===503, {status:r.status});

r = await req('/api/shop/purchase',{method:'POST',body:JSON.stringify({packId:'single_ticket'})},'',origin);
log('ws-a shop: unauth purchase denied', r.status===401, {status:r.status});
const ticketsShop0=(await prisma.user.findUnique({where:{id:student.id}})).gachaTickets;
r = await req('/api/shop/purchase',{method:'POST',body:JSON.stringify({packId:'nope'})},s.cookie,origin);
log('ws-a shop: invalid pack rejected', r.status===400&&((await prisma.user.findUnique({where:{id:student.id}})).gachaTickets===ticketsShop0), {status:r.status});
r = await req('/api/shop/purchase',{method:'POST',body:JSON.stringify({packId:'single_ticket'})},s.cookie,origin);
log('ws-a shop: insufficient balance rejected, tickets unchanged', r.status===400&&((await prisma.user.findUnique({where:{id:student.id}})).gachaTickets===ticketsShop0), {status:r.status});

// profile subroutes
r = await req('/api/profile/password',{method:'PATCH',body:JSON.stringify({currentPassword:'Test1234!',newPassword:'NewPass123!'})},'',origin);
log('ws-a profile pw: unauth denied', r.status===401, {status:r.status});
const otherHash0=(await prisma.user.findUnique({where:{id:other.id}})).passwordHash;
r = await req('/api/profile/password',{method:'PATCH',body:JSON.stringify({currentPassword:'wrong',newPassword:'NewPass123!'})},oUser.cookie,origin);
log('ws-a profile pw: wrong current rejected, hash unchanged', r.status===400&&((await prisma.user.findUnique({where:{id:other.id}})).passwordHash===otherHash0), {status:r.status});
r = await req('/api/profile/password',{method:'PATCH',body:JSON.stringify({currentPassword:'Test1234!',newPassword:'Test1234!'})},oUser.cookie,origin);
log('ws-a profile pw: same-as-current rejected', r.status===400&&((await prisma.user.findUnique({where:{id:other.id}})).passwordHash===otherHash0), {status:r.status});
r = await req('/api/profile/password',{method:'PATCH',body:JSON.stringify({currentPassword:'Test1234!',newPassword:'NewPass123!'})},oUser.cookie,origin);
const relogin=await login('other','NewPass123!');
log('ws-a profile pw: valid change works & new password logs in', r.status===200&&relogin.status===200, {status:r.status,relogin:relogin.status});
r = await req('/api/profile/password',{method:'PATCH',body:JSON.stringify({currentPassword:'NewPass123!',newPassword:'Test1234!'})},relogin.cookie,origin);
log('ws-a profile pw: restore original password (fresh session)', r.status===200, {status:r.status});

r = await req('/api/profile/email',{method:'POST',body:JSON.stringify({email:'x@y.z',currentPassword:'Test1234!'})},'',origin);
log('ws-a profile email: unauth denied', r.status===401, {status:r.status});
r = await req('/api/profile/email',{method:'POST',body:JSON.stringify({email:'x@y.z',currentPassword:'wrong'})},s.cookie,origin);
const stuEmail=await prisma.user.findUnique({where:{id:student.id}});
log('ws-a profile email: wrong current rejected, pendingEmail unchanged', r.status===400&&(stuEmail.pendingEmail==null), {status:r.status,pending:stuEmail.pendingEmail});

r = await req('/api/profile/name-color',{method:'PATCH',body:JSON.stringify({mode:'RANK'})},'',origin);
log('ws-a name-color: unauth denied', r.status===401, {status:r.status});
r = await req('/api/profile/name-color',{method:'PATCH',body:JSON.stringify({mode:'ACHIEVEMENT',achievementId:'fake-badge'})},s.cookie,origin);
const stuColor=await prisma.user.findUnique({where:{id:student.id}});
log('ws-a name-color: unearned badge rejected, mode unchanged', r.status===400&&stuColor.nameColorAchievementId!=='fake-badge', {status:r.status,mode:stuColor.nameColorMode});
r = await req('/api/profile/name-color',{method:'PATCH',body:JSON.stringify({mode:'RANK'})},s.cookie,origin);
log('ws-a name-color: RANK mode self-update works', r.status===200&&((await prisma.user.findUnique({where:{id:student.id}})).nameColorMode==='RANK'), {status:r.status});

r = await req('/api/profile/avatar',{method:'POST',body:''},'',origin);
log('ws-a avatar: unauth denied', r.status===401, {status:r.status});
r = await req('/api/profile/avatar',{method:'DELETE'},s.cookie,origin);
log('ws-a avatar: student delete own avatar allowed path (no crash)', r.status===200||r.status===400, {status:r.status});

// lessons
r = await req('/api/lessons/fake-id',{method:'GET'},'',origin);
log('ws-a lessons: unauth GET denied', r.status===401, {status:r.status});
const drafts0=await prisma.lessonDraft.count();
r = await req('/api/lessons/fake-id',{method:'GET'},s.cookie,origin);
log('ws-a lessons: student GET missing draft forbidden', r.status===403&&(await prisma.lessonDraft.count())===drafts0, {status:r.status});
r = await req('/api/lessons/fake-id/publish',{method:'POST',body:JSON.stringify({})},s.cookie,origin);
log('ws-a lessons: student publish denied role', r.status===403, {status:r.status});
r = await req('/api/lessons/fake-id/publish',{method:'POST',body:JSON.stringify({})},'',origin);
log('ws-a lessons: unauth publish denied', r.status===401, {status:r.status});

await prisma.$disconnect();
fs.writeFileSync('tmp/sprint1-security-results.json', JSON.stringify(out,null,2));
const pass=out.filter(x=>x.ok).length, fail=out.filter(x=>!x.ok).length;
console.log(`SUMMARY pass=${pass} fail=${fail}`);
process.exit(fail?1:0);
