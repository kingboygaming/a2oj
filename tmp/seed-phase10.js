const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
(async()=>{
  const prisma=new PrismaClient();
  const hash=await bcrypt.hash('TestPass123!',10);
  const admin=await prisma.user.upsert({where:{username:'contest_admin'},update:{},create:{username:'contest_admin',displayName:'Contest Admin',passwordHash:hash,role:'ADMIN'}});
  const student=await prisma.user.upsert({where:{username:'contest_user'},update:{},create:{username:'contest_user',displayName:'Contest User',passwordHash:hash,role:'STUDENT'}});
  const problem=await prisma.problem.create({data:{
    slug:'sum-a-b-phase10', title:'Tổng A+B', statement:'Nhập hai số a,b. In a+b.', difficulty:'EASY',
    timeLimitMs:1000, memoryLimitMb:256, published:true, contestOnly:true, judgeType:'STANDARD', scoringMode:'ICPC', ioMode:'STDIO', authorId: admin.id,
    testCases:{create:[{input:'1 2\n',output:'3\n',isSample:true,points:0,order:0},{input:'-5 7\n',output:'2\n',isSample:false,points:100,order:1}]}
  }});
  const now=new Date();
  const contest=await prisma.contest.create({data:{
    slug:'phase10-final-contest', title:'Phase10 Final Contest', description:'Contest ôn tập cuối kỳ (test)',
    startAt:new Date(now.getTime()-5*60*1000), endAt:new Date(now.getTime()+60*60*1000),
    scoringMode:'ICPC', testLimit:0, authorId:admin.id,
    problems:{create:[{problemId:problem.id,letter:'A'}]}
  }});
  console.log(JSON.stringify({admin:admin.id,student:student.id,problem:problem.id,contest:contest.id}));
  await prisma.$disconnect();
})().catch(e=>{console.error(e.message); process.exit(1);});
