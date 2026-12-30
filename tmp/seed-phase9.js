const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
(async () => {
  const prisma = new PrismaClient();
  try {
    const hash = await bcrypt.hash('TestPass123!', 10);
    const admin = await prisma.user.upsert({ where: { username: 'qa_admin' }, update: {}, create: { username:'qa_admin', displayName:'QA Admin', passwordHash: hash, role:'ADMIN' } });
    const user = await prisma.user.upsert({ where: { username: 'qa_user' }, update: {}, create: { username:'qa_user', displayName:'QA User', passwordHash: hash, role:'STUDENT' } });
    console.log(JSON.stringify({admin:admin.id, user:user.id}));
  } finally { await prisma.$disconnect(); }
})().catch(e=>{ console.error(e.message); process.exit(1); });
