import sharp from "sharp";
import fs from "fs";
import path from "path";

const incomingDir = "D:\\a2clttoj\\public\\assets\\prototype\\incoming";
const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";

// Batch 2 spec (từ STAGE4_ASSET_SPECIFICATIONS.md)
const specs = {
  "troop_archer_idle": { width: 128, height: 128 },
  "troop_cavalry_idle": { width: 128, height: 128 },
};

const results = [];

for (const [name, spec] of Object.entries(specs)) {
  const inputPath = path.join(incomingDir, `${name}.png`);
  console.log(`\n=== ${name} ===`);
  console.log(`Input: ${inputPath}`);
  console.log(`Target: ${spec.width}x${spec.height}`);

  if (!fs.existsSync(inputPath)) {
    console.log("  ❌ INPUT NOT FOUND");
    results.push({ name, ok: false, error: "input missing" });
    continue;
  }

  try {
    // Step 1: Resize trước (fit:cover → chuẩn spec, không méo)
    const buf = await sharp(inputPath)
      .resize(spec.width, spec.height, {
        fit: "cover",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .raw()
      .toBuffer();

    // Step 2: Sample background từ 4 góc của ảnh đã resize
    const s = 10;
    const corners = [
      { x: 0, y: 0 },
      { x: spec.width - s, y: 0 },
      { x: 0, y: spec.height - s },
      { x: spec.width - s, y: spec.height - s },
    ];
    let tr = 0, tg = 0, tb = 0, cnt = 0;
    for (const c of corners) {
      for (let dy = 0; dy < s; dy++) {
        for (let dx = 0; dx < s; dx++) {
          const idx = ((c.y + dy) * spec.width + (c.x + dx)) * 4;
          tr += buf[idx]; tg += buf[idx + 1]; tb += buf[idx + 2]; cnt++;
        }
      }
    }
    const bgR = Math.round(tr / cnt), bgG = Math.round(tg / cnt), bgB = Math.round(tb / cnt);
    console.log(`  Background RGB: (${bgR},${bgG},${bgB})`);

    // Step 3: Build output RGBA với alpha theo khoảng cách màu nền
    const out = Buffer.alloc(spec.width * spec.height * 4);
    const tolerance = 60, feather = 40;
    let trans = 0, semi = 0, opa = 0;

    for (let p = 0; p < spec.width * spec.height; p++) {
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
    const total = spec.width * spec.height;
    console.log(`  Alpha: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);

    // Step 4: Export PNG
    const outputPath = path.join(outputDir, `${name}.png`);
    await sharp(out, { raw: { width: spec.width, height: spec.height, channels: 4 } })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(outputPath);

    // Step 5: Verify output
    const vMeta = await sharp(outputPath).metadata();
    const vBuf = await sharp(outputPath).raw().toBuffer();
    let vTrans = 0;
    for (let p = 0; p < vMeta.width * vMeta.height; p++) {
      if (vBuf[p * 4 + 3] === 0) vTrans++;
    }
    const dimOk = vMeta.width === spec.width && vMeta.height === spec.height;
    const alphaOk = vTrans > 0;
    const ok = dimOk && vMeta.channels === 4 && alphaOk && vMeta.format === "png";
    console.log(`  Verify: ${vMeta.width}x${vMeta.height}, ch=${vMeta.channels}, format=${vMeta.format}, trans=${vTrans} (${((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1)}%)`);
    console.log(`  RESULT: ${ok ? "✅ PASS" : "❌ FAIL"}`);

    results.push({ name, ok, path: outputPath, width: vMeta.width, height: vMeta.height, transPct: ((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1), channels: vMeta.channels });
  } catch (err) {
    console.error("  ❌ ERROR:", err.message);
    results.push({ name, ok: false, error: err.message });
  }
}

console.log("\n=== BATCH 2 SUMMARY ===");
for (const r of results) {
  console.log(`${r.name}: ${r.ok ? "PASS" : "FAIL"} ${r.width ? `${r.width}x${r.height}` : ""} trans=${r.transPct ?? "-"}%`);
}
