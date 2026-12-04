import sharp from "sharp";
import fs from "fs";
import path from "path";

const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";

const assets = [
  { name: "troop_infantry_idle", spec: { w: 128, h: 128 } },
  { name: "monster_goblin_level_1_idle", spec: { w: 96, h: 96 } },
  { name: "building_castle_level_1_idle", spec: { w: 256, h: 256 } },
];

console.log("=== STAGE 2.5 FINAL VERIFICATION ===\n");

let allPassed = true;

for (const { name, spec } of assets) {
  const filePath = path.join(outputDir, `${name}.png`);
  console.log(`--- ${name} ---`);
  console.log(`Path: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    console.log("  STATUS: BLOCKED - File not found");
    allPassed = false;
    continue;
  }

  const stat = fs.statSync(filePath);
  console.log(`Size: ${stat.length} bytes`);

  try {
    const meta = await sharp(filePath).metadata();
    console.log(`Dimensions: ${meta.width}×${meta.height}`);
    console.log(`Spec required: ${spec.w}×${spec.h}`);
    const dimOk = meta.width === spec.w && meta.height === spec.h;
    console.log(`Dimension match: ${dimOk ? "PASS" : "FAIL"}`);
    console.log(`Channels: ${meta.channels}`);
    console.log(`Has Alpha (RGBA): ${meta.channels === 4 ? "PASS" : "FAIL"}`);
    console.log(`Format: ${meta.format}`);
    const formatOk = meta.format === "png";
    console.log(`Format PNG: ${formatOk ? "PASS" : "FAIL"}`);

    const buf = await sharp(filePath).raw().toBuffer();
    let trans = 0, opa = 0, semi = 0;
    for (let p = 0; p < meta.width * meta.height; p++) {
      const a = buf[p * 4 + 3];
      if (a === 0) trans++;
      else if (a === 255) opa++;
      else semi++;
    }
    const total = meta.width * meta.height;
    const transPct = ((trans / total) * 100).toFixed(1);
    console.log(`Alpha: transparent=${transPct}%, semi-transparent=${((semi/total)*100).toFixed(1)}%, opaque=${((opa/total)*100).toFixed(1)}%`);
    const alphaOk = trans > 0;
    console.log(`Background transparent: ${alphaOk ? "PASS" : "FAIL"}`);

    const passed = dimOk && meta.channels === 4 && formatOk && alphaOk;
    console.log(`OVERALL: ${passed ? "✅ COMPLETED" : "❌ NEEDS REVIEW"}\n`);
    if (!passed) allPassed = false;
  } catch (err) {
    console.error(`ERROR: ${err.message}\n`);
    allPassed = false;
  }
}

console.log(`\n=== STAGE 2.5 FINAL STATUS: ${allPassed ? "COMPLETED" : "NEEDS REVIEW"} ===`);
