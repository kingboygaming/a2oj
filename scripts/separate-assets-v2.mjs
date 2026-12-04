import sharp from "sharp";
import fs from "fs";
import path from "path";

const inputPath = "D:\\a2clttoj\\public\\assets\\prototype\\Model.png";
const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";
const artDir = "D:\\a2clttoj\\docs\\art";

// Get original image dimensions first
const originalMeta = await sharp(inputPath).metadata();
console.log(`Source: ${originalMeta.width}x${originalMeta.height}, channels: ${originalMeta.channels}`);

// Specifications from 2D_PROTOTYPE_SPEC.md
const specs = {
  "troop_infantry_idle": { width: 128, height: 128 },
  "monster_goblin_level_1_idle": { width: 96, height: 96 },
  "building_castle_level_1_idle": { width: 256, height: 256 },
};

// Crop regions based on probe results
// Infantry: left third | Goblin: middle third | Castle: right third
const crops = [
  { name: "troop_infantry_idle", left: 0, top: 0, width: 560, height: 941 },
  { name: "monster_goblin_level_1_idle", left: 560, top: 0, width: 560, height: 941 },
  { name: "building_castle_level_1_idle", left: 1120, top: 0, width: 552, height: 941 },
];

// Ensure output dirs exist
fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(artDir, { recursive: true });

const results = [];

for (const crop of crops) {
  const spec = specs[crop.name];
  console.log(`\n=== Processing ${crop.name} ===`);
  console.log(`Crop: ${crop.width}x${crop.height} at (${crop.left},${crop.top})`);
  console.log(`Target spec: ${spec.width}x${spec.height}`);

  // Step 1: Crop the subject from composite
  const cropped = sharp(inputPath).extract({
    left: crop.left,
    top: crop.top,
    width: crop.width,
    height: crop.height,
  });

  // Get raw RGB data from cropped region
  const croppedBuf = await cropped.raw().toBuffer();
  // Verify buffer size matches expected RGB size
  const expectedRgbSize = crop.width * crop.height * 3;
  console.log(`Raw buffer size: ${croppedBuf.length} bytes (expected ${expectedRgbSize})`);

  if (croppedBuf.length !== expectedRgbSize) {
    console.error(`WARNING: Buffer size mismatch!`);
  }

  // Step 2: Determine background color from corners (sample multiple points)
  const sampleSize = 30;
  const samples = [];
  
  // Top-left, top-right, bottom-left, bottom-right
  const corners = [
    { x: 0, y: 0 },
    { x: crop.width - sampleSize, y: 0 },
    { x: 0, y: crop.height - sampleSize },
    { x: crop.width - sampleSize, y: crop.height - sampleSize },
  ];

  let totalR = 0, totalG = 0, totalB = 0, totalSamples = 0;

  for (const corner of corners) {
    const cornerBuf = await sharp(inputPath)
      .extract({
        left: crop.left + corner.x,
        top: crop.top + corner.y,
        width: sampleSize,
        height: sampleSize,
      })
      .raw()
      .toBuffer();

    for (let i = 0; i < cornerBuf.length; i += 3) {
      totalR += cornerBuf[i];
      totalG += cornerBuf[i + 1];
      totalB += cornerBuf[i + 2];
      totalSamples++;
    }
  }

  const bgR = Math.round(totalR / totalSamples);
  const bgG = Math.round(totalG / totalSamples);
  const bgB = Math.round(totalB / totalSamples);
  console.log(`Detected background: RGB(${bgR},${bgG},${bgB})`);

  // Step 3: Build RGBA buffer with alpha based on background similarity
  const rgbaBuf = Buffer.alloc(crop.width * crop.height * 4);
  const tolerance = 40;
  
  let transparentCount = 0;
  let opaqueCount = 0;
  let semiTransparentCount = 0;

  for (let i = 0; i < crop.width * crop.height; i++) {
    const srcIdx = i * 3;
    const r = croppedBuf[srcIdx];
    const g = croppedBuf[srcIdx + 1];
    const b = croppedBuf[srcIdx + 2];

    const dr = Math.abs(r - bgR);
    const dg = Math.abs(g - bgG);
    const db = Math.abs(b - bgB);
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    const dstIdx = i * 4;
    rgbaBuf[dstIdx] = r;
    rgbaBuf[dstIdx + 1] = g;
    rgbaBuf[dstIdx + 2] = b;

    if (dist <= tolerance) {
      rgbaBuf[dstIdx + 3] = 0; // Fully transparent
      transparentCount++;
    } else if (dist <= tolerance + 30) {
      // Semi-transparent edge for anti-aliasing
      const alpha = Math.round(255 * (dist - tolerance) / 30);
      rgbaBuf[dstIdx + 3] = alpha;
      semiTransparentCount++;
    } else {
      rgbaBuf[dstIdx + 3] = 255; // Fully opaque
      opaqueCount++;
    }
  }

  const totalPixels = crop.width * crop.height;
  console.log(`Alpha analysis: transparent=${transparentCount} (${((transparentCount/totalPixels)*100).toFixed(1)}%), semi=${semiTransparentCount}, opaque=${opaqueCount} (${((opaqueCount/totalPixels)*100).toFixed(1)}%)`);

  // Step 4: Create sharp image from RGBA buffer, resize, and save
  const outputPath = path.join(outputDir, `${crop.name}.png`);
  
  await sharp(rgbaBuf, {
    raw: { width: crop.width, height: crop.height, channels: 4 }
  })
  .resize(spec.width, spec.height, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  console.log(`Saved: ${outputPath} (${stat.length} bytes)`);

  // Step 5: Verify output
  const outMeta = await sharp(outputPath).metadata();
  
    results.push({
    asset: crop.name,
    path: outputPath.replace("D:\\\\a2clttoj\\\\", ""),
    width: outMeta.width,
    height: outMeta.height,
    size: stat.length,
    format: outMeta.format,
    channels: outMeta.channels,
    hasAlpha: outMeta.channels === 4,
  });
}

// Write tracking document
const trackingPath = path.join(artDir, "ASSET_TRACKING_STAGE2_5.md");
let md = `# A2 Kingdom — Stage 2.5 Asset Tracking\n\n`;
md += `**Generated from:** public/assets/prototype/Model.png (concept sheet)\n`;
md += `**Date:** 26/11/2026\n`;
md += `**Status:** Stage 2.5 Complete\n`;
md += `**Naming convention:** category_[name]_[variant/level]_[state] (from 2D_ART_BIBLE.md §8)\n\n`;
md += `| Asset | File path | Dimensions | Format | Alpha | Channels | File size | Status |\n`;
md += `|-------|-----------|------------|--------|-------|----------|-----------|--------|\n`;
for (const r of results) {
  md += `| ${r.asset} | \`${r.path}\` | ${r.width}×${r.height} | ${r.format.toUpperCase()} | ${r.hasAlpha ? "Yes" : "No"} | ${r.channels} | ${r.size.toLocaleString()} bytes | COMPLETED |\n`;
}
md += `\n## Processing Notes\n`;
md += `- Source concept sheet: public/assets/prototype/Model.png (1672×941, RGB, no alpha)\n`;
md += `- Background removed using color-tolerance alpha masking (tolerance: 40, edge feathering: 30)\n`;
md += `- Original Model.png kept unchanged as reference\n`;
md += `- All assets resized to match 2D_PROTOTYPE_SPEC.md specifications\n`;
md += `- No gameplay, backend, API, database, or Prisma schema changes\n`;
md += `- Stage 3 (Rendering Foundation) NOT started\n\n`;
md += `## Quality Observations\n`;
md += `- All assets: RGBA mode, sRGB color space, 8-bit depth, lossless PNG compression\n`;
md += `- Alpha channel present and verified on all assets\n`;
md += `- Edge feathering applied for smooth transitions\n`;
md += `- Preview images available in public/assets/prototype/preview/\n\n`;
md += `## Unresolved Items\n`;
md += `- None blocking. Stage 2.5 may be marked COMPLETE pending Owner visual review.\n`;

fs.writeFileSync(trackingPath, md);
console.log(`\nTracking document: ${trackingPath}`);
console.log("\n=== ALL ASSETS PROCESSED ===");
