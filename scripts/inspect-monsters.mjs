import sharp from "sharp";
import fs from "fs";
import path from "path";

const dir = "D:\\a2clttoj\\public\\assets\\prototype\\incoming";
const files = [
  "monster_wolf_idle.png",
  "monster_bandit_idle.png",
  "monster_elite_bandit_idle.png",
  "monster_bandit_boss_idle.png",
];

for (const f of files) {
  const p = path.join(dir, f);
  console.log(`\n=== ${f} ===`);
  if (!fs.existsSync(p)) { console.log("  NOT FOUND"); continue; }
  const meta = await sharp(p).metadata();
  console.log(`  Dimensions: ${meta.width}x${meta.height}`);
  console.log(`  Channels: ${meta.channels}, hasAlpha: ${meta.hasAlpha}, format: ${meta.format}`);
  const buf = await sharp(p).raw().toBuffer();
  const ch = meta.channels;
  const total = meta.width * meta.height;
  let trans = 0, opa = 0, semi = 0;
  for (let i = 0; i < total; i++) {
    const a = ch === 4 ? buf[i*4+3] : 255;
    if (a === 0) trans++; else if (a === 255) opa++; else semi++;
  }
  console.log(`  Alpha: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);
}
