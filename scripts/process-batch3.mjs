import sharp from "sharp";
import fs from "fs";
import path from "path";

const incomingDir = "D:\\a2clttoj\\public\\assets\\prototype\\incoming";
const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";

// Batch 3: input file → output asset ID + spec (từ STAGE4_ASSET_SPECIFICATIONS.md)
const mappings = [
  { input: "monster_wolf_idle.png", output: "monster_wolf_level_2_idle", w: 96, h: 96 },
  { input: "monster_bandit_idle.png", output: "monster_bandit_level_3_idle", w: 96, h: 96 },
  { input: "monster_elite_bandit_idle.png", output: "monster_elite_level_5_idle", w: 128, h: 128 },
  { input: "monster_bandit_boss_idle.png", output: "monster_boss_idle", w: 256, h: 256 },
];

const results = [];

for (const m of mappings) {
  const inputPath = path.join(incomingDir, m.input);
  console.log(`\n=== ${m.output} ===`);
  console.log(`Input: ${m.input} → Target: ${m.w}x${m.h}`);

  if (!fs.existsSync(inputPath)) {
    console.log("  ❌ INPUT NOT FOUND");
    results.push({ name: m.output, ok: false });
    continue;
  }

  try {
    // Step 1: Resize
    const buf = await sharp(inputPath)
      .resize(m.w, m.h, { fit: "cover", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .raw()
      .toBuffer();

    // Step 2: Sample background từ 4 góc
    const s = 10;
    const corners = [
      { x: 0, y: 0 },
      { x: m.w - s, y: 0 },
      { x: 0, y: m.h - s },
      { x: m.w - s, y: m.h - s },
    ];
    let tr = 0, tg = 0, tb = 0, cnt = 0;
    for (const c of corners) {
      for (let dy = 0; dy < s; dy++) {
        for (let dx = 0; dx < s; dx++) {
          const idx = ((c.y + dy) * m.w + (c.x + dx)) * 4;
          tr += buf[idx]; tg += buf[idx + 1]; tb += buf[idx + 2]; cnt++;
        }
      }
    }
    const bgR = Math.round(tr / cnt), bgG = Math.round(tg / cnt), bgB = Math.round(tb / cnt);
    console.log(`  Background RGB: (${bgR},${bgG},${bgB})`);

    // Step 3: Remove background (alpha tolerance + feather)
    const out = Buffer.alloc(m.w * m.h * 4);
    const tolerance = 60, feather = 40;
    let trans = 0, semi = 0, opa = 0;

    for (let p = 0; p < m.w * m.h; p++) {
      const src = p * 4;
      const r = buf[src], g = buf[src + 1], b = buf[src + 2], a = buf[src + 3];
      const dr = Math.abs(r - bgR), dg = Math.abs(g - bgG), db = Math.abs(b - bgB);
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      const dst = p * 4;
      out[dst] = r; out[dst + 1] = g; out[dst + 2] = b;

      if (a === 0 || dist <= tolerance) {
        out[dst + 3] = 0; trans++;
      } else if (dist <= tolerance + feather) {
        out[dst + 3] = Math.min(Math.round(255 * (dist - tolerance) / feather), a);
        semi++;
      } else {
        out[dst + 3] = a; opa++;
      }
    }
    const total = m.w * m.h;
    console.log(`  Alpha: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);

    // Step 4: Export
    const outputPath = path.join(outputDir, `${m.output}.png`);
    await sharp(out, { raw: { width: m.w, height: m.h, channels: 4 } })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(outputPath);

    // Step 5: Verify
    const vMeta = await sharp(outputPath).metadata();
    const vBuf = await sharp(outputPath).raw().toBuffer();
    let vTrans = 0;
    for (let p = 0; p < vMeta.width * vMeta.height; p++) {
      if (vBuf[p * 4 + 3] === 0) vTrans++;
    }
    const dimOk = vMeta.width === m.w && vMeta.height === m.h;
    const ok = dimOk && vMeta.channels === 4 && vMeta.format === "png" && vTrans > 0;
    console.log(`  Verify: ${vMeta.width}x${vMeta.height}, ch=${vMeta.channels}, trans=${vTrans} (${((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1)}%)`);
    console.log(`  RESULT: ${ok ? "✅ PASS" : "❌ FAIL"}`);
    results.push({ name: m.output, ok, w: vMeta.width, h: vMeta.height, transPct: ((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1) });
  } catch (err) {
    console.error("  ❌ ERROR:", err.message);
    results.push({ name: m.output, ok: false });
  }
}

console.log("\n=== BATCH 3 SUMMARY ===");
for (const r of results) {
  console.log(`${r.name}: ${r.ok ? "PASS" : "FAIL"} ${r.w ? `${r.w}x${r.h}` : ""} trans=${r.transPct ?? "-"}%`);
}
