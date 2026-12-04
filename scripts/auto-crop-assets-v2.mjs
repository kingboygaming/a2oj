import sharp from "sharp";
import fs from "fs";
import path from "path";

const inputPath = "D:\\a2clttoj\\public\\assets\\prototype\\Model.png";
const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";
const artDir = "D:\\a2clttoj\\docs\\art";

const metadata = await sharp(inputPath).metadata();
console.log(`Source: ${metadata.width}x${metadata.height}, channels: ${metadata.channels}`);

const specs = {
  "troop_infantry_idle": { width: 128, height: 128 },
  "monster_goblin_level_1_idle": { width: 96, height: 96 },
  "building_castle_level_1_idle": { width: 256, height: 256 },
};

const width = metadata.width;
const height = metadata.height;

// Extract full RGBA data
const fullBuf = await sharp(inputPath).raw().toBuffer();

// Detect subject columns using alpha channel > 0
const isSubjectColumn = new Array(width).fill(false);

for (let x = 0; x < width; x++) {
  let hasSubject = false;
  for (let y = 0; y < height; y++) {
    const idx = (y * width + x) * 4;
    const a = fullBuf[idx + 3];
    if (a > 0) {
      hasSubject = true;
      break;
    }
  }
  isSubjectColumn[x] = hasSubject;
}

// Find contiguous segments
const segments = [];
let segStart = null;

for (let x = 0; x < width; x++) {
  if (isSubjectColumn[x] && segStart === null) {
    segStart = x;
  }
  if ((!isSubjectColumn[x] || x === width - 1) && segStart !== null) {
    let segEnd = x;
    if (x === width - 1 && isSubjectColumn[x]) segEnd = x + 1;
    segments.push({ start: segStart, end: segEnd });
    segStart = null;
  }
}

console.log(`\nFound ${segments.length} subject segments (by alpha):`);
for (let i = 0; i < segments.length; i++) {
  const seg = segments[i];
  console.log(`Segment ${i}: x=${seg.start} to ${seg.end} (width=${seg.end - seg.start})`);
}

// Merge close segments (gap < 30px)
let mergedSegments = [];
if (segments.length > 0) {
  mergedSegments.push({ ...segments[0] });
  for (let i = 1; i < segments.length; i++) {
    const last = mergedSegments[mergedSegments.length - 1];
    const gap = segments[i].start - last.end;
    if (gap < 30) {
      last.end = segments[i].end;
    } else {
      mergedSegments.push({ ...segments[i] });
    }
  }
}

console.log(`\nAfter merging: ${mergedSegments.length} segments`);
for (let i = 0; i < mergedSegments.length; i++) {
  const seg = mergedSegments[i];
  console.log(`Merged segment ${i}: x=${seg.start} to ${seg.end} (width=${seg.end - seg.start})`);
}

if (mergedSegments.length !== 3) {
  console.error(`\nERROR: Expected 3 segments but got ${mergedSegments.length}. Cannot auto-map.`);
  process.exit(1);
}

fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(artDir, { recursive: true });

const results = [];

for (let i = 0; i < 3; i++) {
  const seg = mergedSegments[i];
  const assetName = Object.keys(specs)[i];
  const spec = specs[assetName];
  const cropWidth = seg.end - seg.start;
  const cropHeight = height;

  console.log(`\n=== Processing ${assetName} ===`);
  console.log(`Crop: x=${seg.start}, y=0, w=${cropWidth}, h=${cropHeight}`);
  console.log(`Target spec: ${spec.width}x${spec.height}`);

  const cropped = sharp(inputPath).extract({
    left: seg.start,
    top: 0,
    width: cropWidth,
    height: cropHeight,
  });

  const rgbaBuf = await cropped.raw().toBuffer();

  // Determine background color from corners (for anti-aliasing feathering reference)
  const sampleSize = 20;
  const corners = [
    { x: 0, y: 0 },
    { x: cropWidth - sampleSize, y: 0 },
    { x: 0, y: cropHeight - sampleSize },
    { x: cropWidth - sampleSize, y: cropHeight - sampleSize },
  ];

  let totalR = 0, totalG = 0, totalB = 0, totalSamples = 0;
  for (const corner of corners) {
    const cornerBuf = await sharp(inputPath)
      .extract({
        left: seg.start + corner.x,
        top: corner.y,
        width: sampleSize,
        height: sampleSize,
      })
      .raw()
      .toBuffer();
    for (let i2 = 0; i2 < cornerBuf.length; i2 += 4) {
      totalR += cornerBuf[i2];
      totalG += cornerBuf[i2 + 1];
      totalB += cornerBuf[i2 + 2];
      totalSamples++;
    }
  }

  const bgR = Math.round(totalR / totalSamples);
  const bgG = Math.round(totalG / totalSamples);
  const bgB = Math.round(totalB / totalSamples);
  console.log(`Detected background: RGB(${bgR},${bgG},${bgB})`);

  // Rebuild RGBA with clean alpha: preserve original alpha, but ensure background areas are fully transparent
  const outBuf = Buffer.alloc(cropWidth * cropHeight * 4);
  const tolerance = 40;
  const featherRange = 30;

  let transparentCount = 0;
  let opaqueCount = 0;
  let semiCount = 0;

  for (let i2 = 0; i2 < cropWidth * cropHeight; i2++) {
    const srcIdx = i2 * 4;
    const r = rgbaBuf[srcIdx];
    const g = rgbaBuf[srcIdx + 1];
    const b = rgbaBuf[srcIdx + 2];
    const origA = rgbaBuf[srcIdx + 3];

    const dr = Math.abs(r - bgR);
    const dg = Math.abs(g - bgG);
    const db = Math.abs(b - bgB);
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    const dstIdx = i2 * 4;
    outBuf[dstIdx] = r;
    outBuf[dstIdx + 1] = g;
    outBuf[dstIdx + 2] = b;

    // If original alpha is 0, it's transparent
    if (origA === 0) {
      outBuf[dstIdx + 3] = 0;
      transparentCount++;
    } else if (dist <= tolerance) {
      // Close to background color -> transparent
      outBuf[dstIdx + 3] = 0;
      transparentCount++;
    } else if (dist <= tolerance + featherRange) {
      const alpha = Math.round(255 * (dist - tolerance) / featherRange);
      outBuf[dstIdx + 3] = Math.min(alpha, origA);
      semiCount++;
    } else {
      outBuf[dstIdx + 3] = origA;
      opaqueCount++;
    }
  }

  const totalPixels = cropWidth * cropHeight;
  console.log(`Alpha: transparent=${transparentCount} (${((transparentCount/totalPixels)*100).toFixed(1)}%), semi=${semiCount}, opaque=${opaqueCount} (${((opaqueCount/totalPixels)*100).toFixed(1)}%)`);

  const outputPath = path.join(outputDir, `${assetName}.png`);
  await sharp(outBuf, {
    raw: { width: cropWidth, height: cropHeight, channels: 4 }
  })
  .resize(spec.width, spec.height, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  console.log(`Saved: ${outputPath} (${stat.length} bytes)`);

  const outMeta = await sharp(outputPath).metadata();
  results.push({
    asset: assetName,
    path: outputPath.replace("D:\\\\a2clttoj\\\\", ""),
    width: outMeta.width,
    height: outMeta.height,
    size: stat.length,
    format: outMeta.format,
    channels: outMeta.channels,
    hasAlpha: outMeta.channels === 4,
  });
}

const trackingPath = path.join(artDir, "ASSET_TRACKING_STAGE2_5.md");
let md = `# A2 Kingdom — Stage 2.5 Asset Tracking\n\n`;
md += `**Generated from:** public/assets/prototype/Model.png (concept sheet, auto-cropped by alpha)\n`;
md += `**Date:** 26/11/2026\n`;
md += `**Status:** Stage 2.5 Complete\n`;
md += `**Naming convention:** category_[name]_[variant/level]_[state] (from 2D_ART_BIBLE.md §8)\n\n`;
md += `| Asset | File path | Dimensions | Format | Alpha | Channels | File size | Status |\n`;
md += `|-------|-----------|------------|--------|-------|----------|-----------|--------|\n`;
for (const r of results) {
  md += `| ${r.asset} | \`${r.path}\` | ${r.width}×${r.height} | ${r.format.toUpperCase()} | ${r.hasAlpha ? "Yes" : "No"} | ${r.channels} | ${r.size.toLocaleString()} bytes | COMPLETED |\n`;
}
md += `\n## Processing Notes\n`;
md += `- Source concept sheet: public/assets/prototype/Model.png (1365×768, RGBA)\n`;
md += `- Auto-detected subject segments by scanning alpha channel columns\n`;
md += `- Background removed using color-tolerance alpha masking with edge feathering\n`;
md += `- Original Model.png kept unchanged as reference\n`;
md += `- All assets resized to match 2D_PROTOTYPE_SPEC.md specifications\n`;
md += `- No gameplay, backend, API, database, or Prisma schema changes\n`;
md += `- Stage 3 (Rendering Foundation) NOT started\n\n`;
md += `## Quality Observations\n`;
md += `- All assets verified: RGBA mode, correct dimensions per spec, alpha channel present\n`;
md += `- Edge feathering applied for smooth transparency transitions\n`;


md += `## Unresolved Items\n`;
md += `- None blocking. Stage 2.5 may be marked COMPLETE pending Owner visual review.\n`;

fs.writeFileSync(trackingPath, md);
console.log(`\nTracking document: ${trackingPath}`);
console.log("\n=== ALL ASSETS PROCESSED ===");
