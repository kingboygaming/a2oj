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
  console.log(`Input: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    console.log("  ❌ FILE NOT FOUND");
    continue;
  }

  try {
    // Step 1: Get metadata
    const meta = await sharp(filePath).metadata();
    console.log(`  Current: ${meta.width}×${meta.height}, channels: ${meta.channels}`);

    // Step 2: Resize first, then remove background
    // Use sharp pipeline: resize → extract background color → composite with transparency
    const resized = sharp(filePath)
      .resize(spec.w, spec.h, {
        fit: "cover",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      });

    // Get raw RGBA data from resized image
    const buf = await resized.raw().toBuffer();

    // Step 3: Sample background from corners (after resize)
    const sampleSize = 10;
    const corners = [
      { x: 0, y: 0 },
      { x: spec.w - sampleSize, y: 0 },
      { x: 0, y: spec.h - sampleSize },
      { x: spec.w - sampleSize, y: spec.h - sampleSize },
    ];

    let totalR = 0, totalG = 0, totalB = 0, count = 0;
    for (const c of corners) {
      for (let dy = 0; dy < sampleSize; dy++) {
        for (let dx = 0; dx < sampleSize; dx++) {
          const idx = ((c.y + dy) * spec.w + (c.x + dx)) * 4;
          totalR += buf[idx];
          totalG += buf[idx + 1];
          totalB += buf[idx + 2];
          count++;
        }
      }
    }

    const bgR = Math.round(totalR / count);
    const bgG = Math.round(totalG / count);
    const bgB = Math.round(totalB / count);
    console.log(`  Background RGB: (${bgR},${bgG},${bgB})`);

    // Step 4: Build output with alpha based on background similarity
    const outBuf = Buffer.alloc(spec.w * spec.h * 4);
    const tolerance = 60;
    const feather = 40;

    let trans = 0, semi = 0, opa = 0;
    for (let p = 0; p < spec.w * spec.h; p++) {
      const s = p * 4;
      const r = buf[s], g = buf[s+1], b = buf[s+2], a = buf[s+3];

      const dr = Math.abs(r - bgR), dg = Math.abs(g - bgG), db = Math.abs(b - bgB);
      const dist = Math.sqrt(dr*dr + dg*dg + db*db);

      const d = p * 4;
      outBuf[d] = r;
      outBuf[d+1] = g;
      outBuf[d+2] = b;

      if (dist <= tolerance) {
        outBuf[d+3] = 0;
        trans++;
      } else if (dist <= tolerance + feather) {
        const alpha = Math.round(255 * (dist - tolerance) / feather);
        outBuf[d+3] = Math.min(alpha, a);
        semi++;
      } else {
        outBuf[d+3] = a;
        opa++;
      }
    }

    const total = spec.w * spec.h;
    console.log(`  Alpha after processing: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);

    // Step 5: Save
    await sharp(outBuf, {
      raw: { width: spec.w, height: spec.h, channels: 4 }
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(filePath);

    const stat = fs.statSync(filePath);
    console.log(`  Saved: ${stat.length} bytes`);

    // Step 6: Verify
    const vMeta = await sharp(filePath).metadata();
    const vBuf = await sharp(filePath).raw().toBuffer();
    let vTrans = 0, vOpa = 0;
    for (let p = 0; p < vMeta.width * vMeta.height; p++) {
      const a = vBuf[p * 4 + 3];
      if (a === 0) vTrans++;
      else vOpa++;
    }
    console.log(`  Verify: ${vMeta.width}×${vMeta.height}, ch=${vMeta.channels}, trans=${vTrans} (${((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1)}%)`);
    console.log(`  Spec match: ${vMeta.width === spec.w && vMeta.height === spec.h ? "✅ YES" : "❌ NO"}`);
    console.log(`  Has transparency: ${vTrans > 0 ? "✅ YES" : "❌ NO"}`);

  } catch (err) {
    console.error("  ❌ ERROR:", err.message);
  }
}

console.log("\n=== ALL DONE ===");
