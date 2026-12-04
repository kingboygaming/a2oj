const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.user
  .findMany({
    where: { role: { in: ["ADMIN", "TEACHER"] } },
    select: { id: true, username: true, displayName: true, role: true },
  })
  .then(async (u) => {
    console.log(JSON.stringify(u, null, 2));
    await p.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await p.$disconnect();
    process.exit(1);
  });
