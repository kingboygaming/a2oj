const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.tag
  .findMany({ select: { name: true }, take: 10 })
  .then(async (t) => {
    console.log(JSON.stringify(t));
    await p.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await p.$disconnect();
    process.exit(1);
  });
