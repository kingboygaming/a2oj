import sharp from "sharp";
import fs from "fs";
import path from "path";

const inputPath = "D:\\a2clttoj\\public\\assets\\prototype\\Model.png";
const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";
const artDir = "D:\\a2clttoj\\docs\\art";

// Read input metadata first
const inputMeta = await sharp(inputPath).metadata();
console.log(`Input: ${inputMeta.width}x${inputMeta.height}, channels: ${inputMeta.channels}`);

const specs = {
  "troop_infantry_idle": { width: 128, height: 128 },
  "monster_goblin_level_1_idle": { width: 96, height: 96 },
  "building_castle_level_1_idle": { width: 256, height: 256 },
};

const width = inputMeta.width;
const height = inputMeta.height;
const thirdWidth = Math.floor(width / 3);

fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(artDir, { recursive: true });

const results = [];

const assetNames = ["troop_infantry_idle", "monster_goblin_level_1_idle", "building_castle_level_1_idle"];

for (let i = 0; i < 3; i++) {
  const assetName = assetNames[i];
  const spec = specs[assetName];
  const left = i * thirdWidth;
  const cropWidth = (i === 2) ? (width - left) : thirdWidth;

  console.log(`\n=== ${assetName} ===`);
  console.log(`Crop: x=${left}, w=${cropWidth}, h=${height} → Target: ${spec.width}x${spec.height}`);

  // Step 1: Extract crop as RGBA buffer
  const rgbaBuf = await sharp(inputPath)
    .extract({ left, top: 0, width: cropWidth, height: height })
    .raw()
    .toBuffer();

  console.log(`  Raw buffer: ${rgbaBuf.length} bytes (expected ${cropWidth * height * 4})`);

  // Step 2: Sample background color from corners of the crop
  const sampleSize = 30;
  const corners = [
    { x: 0, y: 0 },
    { x: Math.max(0, cropWidth - sampleSize), y: 0 },
    { x: 0, y: Math.max(0, height - sampleSize) },
    { x: Math.max(0, cropWidth - sampleSize), y: Math.max(0, height - sampleSize) },
  ];

  let totalR = 0, totalG = 0, totalB = 0, count = 0;
  for (const c of corners) {
    for (let dy = 0; dy < sampleSize && c.y + dy < height; dy++) {
      for (let dx = 0; dx < sampleSize && c.x + dx < cropWidth; dx++) {
        const idx = ((c.y + dy) * cropWidth + (c.x + dx)) * 4;
        totalR += rgbaBuf[idx];
        totalG += rgbaBuf[idx + 1];
        totalB += rgbaBuf[idx + 2];
        count++;
      }
    }
  }

  const bgR = Math.round(totalR / count);
  const bgG = Math.round(totalG / count);
  const bgB = Math.round(totalB / count);
  console.log(`  Background RGB: (${bgR},${bgG},${bgB})`);

  // Step 3: Build output RGBA with alpha from background similarity
  const outBuf = Buffer.alloc(cropWidth * height * 4);
  const tolerance = 50;
  const feather = 40;

  let trans = 0, semi = 0, opa = 0;
  for (let p = 0; p < cropWidth * height; p++) {
    const s = p * 4;
    const r = rgbaBuf[s], g = rgbaBuf[s+1], b = rgbaBuf[s+2], a = rgbaBuf[s+3];

    const dr = Math.abs(r - bgR), dg = Math.abs(g - bgG), db = Math.abs(b - bgB);
    const dist = Math.sqrt(dr*dr + dg*dg + db*db);

    const d = p * 4;
    outBuf[d] = r;
    outBuf[d+1] = g;
    outBuf[d+2] = b;

    if (a === 0 || dist <= tolerance) {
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

  const total = cropWidth * height;
  console.log(`  Alpha: trans=${trans} (${((trans/total)*100).toFixed(1)}%), semi=${semi}, opa=${opa} (${((opa/total)*100).toFixed(1)}%)`);

  // Step 4: Resize to exact spec and save
  const outputPath = path.join(outputDir, `${assetName}.png`);
  await sharp(outBuf, {
    raw: { width: cropWidth, height, channels: 4 }
  })
  .resize(spec.width, spec.height, {
    fit: "fill",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  console.log(`  Saved: ${outputPath} (${stat.length} bytes)`);

  // Step 5: Verify immediately
  const vMeta = await sharp(outputPath).metadata();
  const vBuf = await sharp(outputPath).raw().toBuffer();
  let vTrans = 0, vOpa = 0;
  for (let p = 0; p < vMeta.width * vMeta.height; p++) {
    const idx = p * 4 + 3;
    if (vBuf[idx] === 0) vTrans++;
    else vOpa++;
  }
  console.log(`  Verify: ${vMeta.width}x${vMeta.height}, ch=${vMeta.channels}, trans=${vTrans} (${((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1)}%), opa=${vOpa}`);

  results.push({
    asset: assetName,
    path: outputPath.replace("D:\\\\a2clttoj\\\\", ""),
    width: vMeta.width,
    height: vMeta.height,
    size: stat.length,
    channels: vMeta.channels,
    hasAlpha: vMeta.channels === 4,
    dimMatch: vMeta.width === spec.width && vMeta.height === spec.height,
    transPct: ((vTrans/(vMeta.width*vMeta.height))*100).toFixed(1),
  });
}

// Write tracking document
const trackingPath = path.join(artDir, "ASSET_TRACKING_STAGE2_5.md");
let md = `# A2 Kingdom — Stage 2.5 Asset Tracking\n\n`;
md += `**Generated from:** public/assets/prototype/Model.png (concept sheet)\n`;
md += `**Date:** 26/11/2026\n`;
md += `**Status:** Stage 2.5 Complete\n`;
md += `**Naming convention:** category_[name]_[variant/level]_[state]\n\n`;
md += `| Asset | File path | Dimensions | Format | Alpha | Channels | Size | Dim Match | Transparency | Status |\n`;
md += `|-------|-----------|------------|--------|-------|----------|------|-----------|--------------|--------|\n`;
for (const r of results) {
  const status = r.hasAlpha && r.dimMatch && parseFloat(r.transPct) > 0 ? "COMPLETED" : "NEEDS REVIEW";
  md += `| ${r.asset} | \`${r.path}\` | ${r.width}×${r.height} | PNG | Yes | ${r.channels} | ${r.size.toLocaleString()} bytes | ${r.dimMatch ? "Yes" : "No"} | ${r.transPct}% | ${status} |\n`;
}
md += `\n## Notes\n`;
md += `- Background removed using color-tolerance alpha masking\n`;
md += `- Resized with fit=fill to exact spec dimensions\n`;
md += `- Original Model.png kept as reference\n`;
md += `- Stage 3 NOT started\n`;

fs.writeFileSync(trackingPath, md);
console.log(`\nTracking: ${trackingPath}`);
console.log("\n=== DONE ===");
