import sharp from "sharp";
import fs from "fs";
import path from "path";

const dir = "D:\\a2clttoj\\public\\assets\\prototype\\incoming";
const files = ["troop_archer_idle.png", "troop_cavalry_idle.png"];

for (const f of files) {
  const p = path.join(dir, f);
  console.log(`\n=== ${f} ===`);
  if (!fs.existsSync(p)) { console.log("  NOT FOUND"); continue; }
  const stat = fs.statSync(p);
  console.log(`  Size: ${stat.length} bytes`);
  try {
    const meta = await sharp(p).metadata();
    console.log(`  Dimensions: ${meta.width}x${meta.height}`);
    console.log(`  Channels: ${meta.channels}, hasAlpha: ${meta.hasAlpha}, format: ${meta.format}, space: ${meta.space}`);

    const buf = await sharp(p).raw().toBuffer();
    const ch = meta.channels;
    let trans = 0, opa = 0, semi = 0;
    const total = meta.width * meta.height;
    for (let i = 0; i < total; i++) {
      const a = ch === 4 ? buf[i*4+3] : 255;
      if (a === 0) trans++; else if (a === 255) opa++; else semi++;
    }
    console.log(`  Alpha: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);
  } catch (err) {
    console.error("  ERROR:", err.message);
  }
}
