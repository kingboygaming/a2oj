import sharp from "sharp";
import fs from "fs";
import path from "path";
import { STAGE4_ASSETS } from "./stage4-asset-specs.mjs";

const dir = "D:\\a2clttoj\\public\\assets\\prototype";
const strict = process.argv.includes("--strict");

const seen = new Set();
const duplicates = [];
for (const a of STAGE4_ASSETS) {
  if (seen.has(a.id)) duplicates.push(a.id);
  seen.add(a.id);
}

let passed = 0;
let failed = 0;
let pending = 0;

console.log(`=== STAGE 4 ASSET VERIFICATION (${STAGE4_ASSETS.length} TOTAL SPECIFIED) ===`);
if (duplicates.length > 0) {
  console.log(`❌ DUPLICATE IDS: ${duplicates.join(", ")}`);
  failed += duplicates.length;
}

for (const a of STAGE4_ASSETS) {
  const p = path.join(dir, `${a.id}.png`);
  if (!fs.existsSync(p)) {
    pending++;
    if (strict) console.log(`${a.id}: ❌ MISSING`);
    continue;
  }
  const meta = await sharp(p).metadata();
  const buf = await sharp(p).ensureAlpha().raw().toBuffer();
  let trans = 0;
  for (let i = 0; i < meta.width * meta.height; i++) {
    if (buf[i * 4 + 3] === 0) trans++;
  }
  const transPct = (trans / (meta.width * meta.height)) * 100;
  const dimOk = meta.width === a.w && meta.height === a.h;
  const alphaOk = a.alphaMode === "transparent" ? trans > 0 : trans === 0;
  const ok = dimOk && meta.channels === 4 && meta.format === "png" && alphaOk;

  if (ok) passed++;
  else failed++;

  console.log(
    `${a.id}: ${ok ? "✅ PASS" : "❌ FAIL"} ${meta.width}x${meta.height}, ch=${meta.channels}, trans=${transPct.toFixed(1)}%`
  );
}

console.log(`\nRESULT: passed=${passed}, failed=${failed}, pending=${pending}, total=${STAGE4_ASSETS.length}`);
if (failed > 0 || (strict && pending > 0)) {
  process.exit(1);
}
