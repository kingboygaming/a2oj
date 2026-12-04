import sharp from "sharp";
import fs from "fs";
import path from "path";

const dir = "D:\\a2clttoj\\public\\assets\\prototype";
const assets = [
  { name: "troop_infantry_idle", w: 128, h: 128 },
  { name: "troop_archer_idle", w: 128, h: 128 },
  { name: "troop_cavalry_idle", w: 128, h: 128 },
  { name: "monster_goblin_level_1_idle", w: 96, h: 96 },
  { name: "building_castle_level_1_idle", w: 256, h: 256 },
];

let all = true;
console.log("=== ALL ASSETS VERIFY ===");
for (const a of assets) {
  const p = path.join(dir, `${a.name}.png`);
  if (!fs.existsSync(p)) { console.log(`${a.name}: ❌ MISSING`); all = false; continue; }
  const meta = await sharp(p).metadata();
  const buf = await sharp(p).raw().toBuffer();
  let trans = 0;
  for (let i = 0; i < meta.width * meta.height; i++) if (buf[i*4+3] === 0) trans++;
  const dimOk = meta.width === a.w && meta.height === a.h;
  const ok = dimOk && meta.channels === 4 && meta.format === "png" && trans > 0;
  console.log(`${a.name}: ${ok ? "✅ PASS" : "❌ FAIL"} ${meta.width}x${meta.height}, ch=${meta.channels}, trans=${((trans/(meta.width*meta.height))*100).toFixed(1)}%`);
  if (!ok) all = false;
}
console.log(`\nRESULT: ${all ? "ALL PASS" : "SOME FAILED"}`);
