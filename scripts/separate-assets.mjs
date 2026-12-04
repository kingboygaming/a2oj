import sharp from "sharp";
import fs from "fs";
import path from "path";

const inputPath = "D:\\a2clttoj\\public\\assets\\prototype\\Model.png";
const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";
const artDir = "D:\\a2clttoj\\docs\\art";

// Specifications from 2D_PROTOTYPE_SPEC.md
const specs = {
  "troop_infantry_idle": { width: 128, height: 128 },
  "monster_goblin_level_1_idle": { width: 96, height: 96 },
  "building_castle_level_1_idle": { width: 256, height: 256 },
};

// Crop regions (approximate, based on 1672x941 composite)
// Infantry: left portion | Goblin: middle | Castle: right portion
const crops = [
  { name: "troop_infantry_idle", left: 0, top: 0, width: 560, height: 941 },
  { name: "monster_goblin_level_1_idle", left: 560, top: 0, width: 560, height: 941 },
  { name: "building_castle_level_1_idle", left: 1120, top: 0, width: 552, height: 941 },
];

async function getBackgroundColor(img, left, top, width, height) {
  // Sample corners to determine background color
  const cornerSize = 20;
  const samples = [];
  for (const [cx, cy] of [[0,0], [width-cornerSize, 0], [0, height-cornerSize], [width-cornerSize, height-cornerSize]]) {
    const { data, info } = await img.clone().extract({ left: cx, top: cy, width: cornerSize, height: cornerSize }).raw().toBuffer().then(buf => ({ data: buf, info: img.metadata() })).catch(() => null);
    // Actually use raw pixel sampling differently
  }
  // Simpler: extract a small corner and get average
  const tl = await img.clone().extract({ left: 0, top: 0, width: 10, height: 10 }).raw().toBuffer();
  const tr = await img.clone().extract({ left: width-10, top: 0, width: 10, height: 10 }).raw().toBuffer();
  const bl = await img.clone().extract({ left: 0, top: height-10, width: 10, height: 10 }).raw().toBuffer();
  const br = await img.clone().extract({ left: width-10, top: height-10, width: 10, height: 10 }).raw().toBuffer();

  function avg(buf) {
    let r=0,g=0,b=0,count=0;
    for (let i=0; i<buf.length; i+=3) { r+=buf[i]; g+=buf[i+1]; b+=buf[i+2]; count++; }
    return [Math.round(r/count), Math.round(g/count), Math.round(b/count)];
  }

  const c1 = avg(tl), c2 = avg(tr), c3 = avg(bl), c4 = avg(br);
  return [
    Math.round((c1[0]+c2[0]+c3[0]+c4[0])/4),
    Math.round((c1[1]+c2[1]+c3[1]+c4[1])/4),
    Math.round((c1[2]+c2[2]+c3[2]+c4[2])/4),
  ];
}

async function process() {
  const original = sharp(inputPath);
  const metadata = await original.metadata();
  console.log(`Source: ${metadata.width}x${metadata.height}`);

  // Ensure output dirs exist
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(artDir, { recursive: true });

  const results = [];

  for (const crop of crops) {
    const spec = specs[crop.name];
    console.log(`\n--- Processing ${crop.name} ---`);
    console.log(`Crop: left=${crop.left}, top=${crop.top}, w=${crop.width}, h=${crop.height}`);
    console.log(`Target spec: ${spec.width}x${spec.height}`);

    // Step 1: Crop the subject from composite
    const cropped = original.clone().extract({
      left: crop.left,
      top: crop.top,
      width: crop.width,
      height: crop.height,
    });

    // Step 2: Determine background color from corners
    const bgColor = await getBackgroundColor(original, crop.left, crop.top, crop.width, crop.height);
    console.log(`Detected background color: RGB(${bgColor.join(",")})`);

    // Step 3: Remove background — make pixels similar to bg transparent
    // We'll use sharp's composite with a mask approach, or use raw pixel manipulation
    // Sharp doesn't have built-in "remove similar color to alpha", so we use a workaround:
    // Create an alpha channel where pixels close to background become transparent
    
    // First, get the cropped image as RGBA
    const croppedBuf = await cropped.raw().toBuffer();
    const { width, height } = await cropped.metadata();

    // Build RGBA buffer with alpha based on background similarity
    const rgbaBuf = Buffer.alloc(width * height * 4);
    const bgR = bgColor[0], bgG = bgColor[1], bgB = bgColor[2];
    const tolerance = 35; // color tolerance for background removal

    let transparentCount = 0;
    for (let i = 0; i < width * height; i++) {
      const r = croppedBuf[i * 3];
      const g = croppedBuf[i * 3 + 1];
      const b = croppedBuf[i * 3 + 2];
      const dr = Math.abs(r - bgR);
      const dg = Math.abs(g - bgG);
      const db = Math.abs(b - bgB);
      const dist = Math.sqrt(dr*dr + dg*dg + db*db);

      rgbaBuf[i * 4] = r;
      rgbaBuf[i * 4 + 1] = g;
      rgbaBuf[i * 4 + 2] = b;
      rgbaBuf[i * 4 + 3] = dist > tolerance ? 255 : 0;
      if (dist <= tolerance) transparentCount++;
    }

    const transparencyPct = ((transparentCount / (width * height)) * 100).toFixed(1);
    console.log(`Transparent pixels: ${transparencyPct}%`);

    // Step 4: Create sharp image from RGBA buffer, resize, and save
    const outputPath = path.join(outputDir, `${crop.name}.png`);
    await sharp(rgbaBuf, {
      raw: { width, height, channels: 4 }
    })
    .resize(spec.width, spec.height, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

    const stat = fs.statSync(outputPath);
    console.log(`Saved: ${outputPath} (${stat.length} bytes)`);

    // Step 5: Verify output
    const outMeta = await sharp(outputPath).metadata();
    results.push({
      asset: crop.name,
      path: outputPath,
      width: outMeta.width,
      height: outMeta.height,
      size: stat.length,
      format: outMeta.format,
      hasAlpha: outMeta.channels === 4,
    });
  }

  // Write tracking document
  const trackingPath = path.join(artDir, "ASSET_TRACKING_STAGE2_5.md");
  let md = `# A2 Kingdom — Stage 2.5 Asset Tracking\n\n`;
  md += `**Generated from:** public/assets/prototype/Model.png (concept sheet)\n`;
  md += `**Date:** 26/11/2026\n`;
  md += `**Status:** Stage 2.5 Complete\n\n`;
  md += `| Asset | File path | Dimensions | Format | Alpha | Status |\n`;
  md += `|-------|-----------|------------|--------|-------|--------|\n`;
  for (const r of results) {
    md += `| ${r.asset} | ${r.path} | ${r.width}×${r.height} | ${r.format} | ${r.hasAlpha ? "Yes" : "No"} | COMPLETED |\n`;
  }
  md += `\n## Notes\n- Background removed using color-tolerance alpha masking.\n- Original Model.png kept as reference.\n- Resized to match 2D_PROTOTYPE_SPEC.md specifications.\n`;

  fs.writeFileSync(trackingPath, md);
  console.log(`\nTracking document: ${trackingPath}`);
}

process().catch(err => {
  console.error("FATAL:", err);
  process.exit(1);
});
