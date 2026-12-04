import sharp from "sharp";
import fs from "fs";
import path from "path";

const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";

const assets = [
  { name: "troop_infantry_idle", spec: { w: 128, h: 128 } },
  { name: "monster_goblin_level_1_idle", spec: { w: 96, h: 96 } },
  { name: "building_castle_level_1_idle", spec: { w: 256, h: 256 } },
];

for (const { name, spec } of assets) {
  const filePath = path.join(outputDir, `${name}.png`);
  console.log(`\n=== ${name} ===`);
  console.log(`File: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    console.log("  ❌ FILE NOT FOUND");
    continue;
  }

  const stat = fs.statSync(filePath);
  console.log(`Size: ${stat.length} bytes`);

  try {
    const meta = await sharp(filePath).metadata();
    console.log(`Dimensions: ${meta.width}×${meta.height}`);
    console.log(`Spec required: ${spec.w}×${spec.h}`);
    console.log(`Spec match: ${meta.width === spec.w && meta.height === spec.h ? "✅ YES" : "❌ NO"}`);
    console.log(`Channels: ${meta.channels}`);
    console.log(`Has Alpha: ${meta.channels === 4 ? "✅ YES" : "❌ NO"}`);
    console.log(`Format: ${meta.format}`);

    const buf = await sharp(filePath).raw().toBuffer();
    let trans = 0, opa = 0, semi = 0;
    for (let p = 0; p < meta.width * meta.height; p++) {
      const a = buf[p * 4 + 3];
      if (a === 0) trans++;
      else if (a === 255) opa++;
      else semi++;
    }
    const total = meta.width * meta.height;
    console.log(`Alpha: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);

    const allOk = meta.width === spec.w && meta.height === spec.h && meta.channels === 4 && trans > 0;
    console.log(`Overall: ${allOk ? "✅ PASS" : "❌ NEEDS FIX"}`);
  } catch (err) {
    console.error("  ❌ ERROR:", err.message);
  }
}
