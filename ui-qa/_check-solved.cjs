const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const ac = await prisma.submission.groupBy({
    by: ["userId"],
    where: { verdict: "AC" },
    _count: { _all: true },
    orderBy: { _count: { userId: "desc" } },
    take: 3,
  });
  const users = await prisma.user.findMany({
    where: { id: { in: ac.map((a) => a.userId) } },
    select: { id: true, username: true, displayName: true },
  });
  console.log(JSON.stringify({ ac, users }, null, 2));
  await prisma.$disconnect();
})().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
