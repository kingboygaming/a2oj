const {PrismaClient}=require('@prisma/client');
(async()=>{const p=new PrismaClient(); const subs=await p.submission.findMany({where:{contestId:'cmy1qpc2w00077x6s3s20ooqf'}, orderBy:{createdAt:'desc'}, take:5, select:{id:true,verdict:true,score:true,createdAt:true,contestId:true}}); console.log(JSON.stringify(subs)); await p.$disconnect();})().catch(e=>{console.error(e.message);process.exit(1)});
