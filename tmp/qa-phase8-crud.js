const { PrismaClient } = require('@prisma/client');
(async () => {
  const prisma = new PrismaClient();
  try {
    const season = await prisma.seasonalEvent.create({
      data: { eventId:'test-event', name:'Test', timezone:'Asia/Ho_Chi_Minh', ruleType:'DATE_RANGE', startAt:new Date('2026-12-01T00:00:00Z'), endAt:new Date('2026-12-31T00:00:00Z'), themeId:'noel', priority:1, enabled:true }
    });
    const user = await prisma.user.create({ data: { username:'qa_tmp_user', displayName:'QA', passwordHash:'x', role:'STUDENT' } });
    const draft = await prisma.lessonDraft.create({ data: { authorId:user.id, topic:'test', title:'T', language:'CPP', mode:'QUICK', generationMethod:'TEMPLATE', status:'DRAFT', validationStatus:'UNVERIFIED', content:'{}' } });
    await prisma.lessonHiddenTest.createMany({ data: [{ draftId:draft.id, input:'1', output:'1', kind:'edge', points:100, order:0 }] });
    const read = await prisma.lessonDraft.findUnique({ where:{id:draft.id}, include:{ hiddenTests:true, author:true } });
    const count = await prisma.lessonHiddenTest.count({ where:{draftId:draft.id} });
    await prisma.lessonDraft.update({ where:{id:draft.id}, data:{ status:'PUBLISHED', validationStatus:'VERIFIED' } });
    await prisma.seasonalEvent.delete({ where:{id:season.id} });
    await prisma.lessonDraft.delete({ where:{id:draft.id} }); // cascade deletes hidden tests
    const countAfter = await prisma.lessonHiddenTest.count({ where:{draftId:draft.id} });
    await prisma.user.delete({ where:{id:user.id} });
    console.log(JSON.stringify({ ok:true, hiddenBefore:count, hiddenAfterCascade:countAfter, readHasHidden: read.hiddenTests.length, author: read.author.username }));
  } finally { await prisma.$disconnect(); }
})().catch(e=>{ console.error(e); process.exit(1); });
