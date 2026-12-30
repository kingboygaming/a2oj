const {PrismaClient}=require('@prisma/client');
(async()=>{const p=new PrismaClient(); const subs=await p.submission.findMany({orderBy:{createdAt:'desc'},take:3,select:{id:true,verdict:true,score:true,timeMs:true,contestId:true,problemId:true,createdAt:true}}); console.log(JSON.stringify(subs)); await p.$disconnect();})().catch(e=>{console.error(e.message);process.exit(1)});
