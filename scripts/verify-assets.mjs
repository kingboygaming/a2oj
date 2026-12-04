import sharp from "sharp";
import fs from "fs";
import path from "path";

const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";

const assets = [
  "troop_infantry_idle",
  "monster_goblin_level_1_idle",
  "building_castle_level_1_idle",
];

for (const name of assets) {
  const filePath = path.join(outputDir, `${name}.png`);
  console.log(`\n=== ${name} ===`);
  console.log(`Path: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    console.log("STATUS: FILE NOT FOUND");
    continue;
  }

  const stat = fs.statSync(filePath);
  console.log(`Size: ${stat.length} bytes`);

  try {
    const meta = await sharp(filePath).metadata();
    console.log(`Format: ${meta.format}`);
    console.log(`Dimensions: ${meta.width}×${meta.height}`);
    console.log(`Channels: ${meta.channels}`);
    console.log(`Has Alpha: ${meta.channels === 4 ? "YES" : "NO"}`);
    console.log(`Space: ${meta.space}`);
    console.log(`Depth: ${meta.depth}`);

    // Check if alpha channel has transparent pixels
    const rgba = await sharp(filePath).raw().toBuffer();
    let transparentPixels = 0;
    let totalPixels = 0;
    for (let i = 3; i < rgba.length; i += 4) {
      totalPixels++;
      if (rgba[i] === 0) transparentPixels++;
    }
    const pct = ((transparentPixels / totalPixels) * 100).toFixed(1);
    console.log(`Alpha analysis: ${transparentPixels}/${totalPixels} fully transparent (${pct}%)`);

    // Check dimensions match spec
    const specs = {
      "troop_infantry_idle": { w: 128, h: 128 },
      "monster_goblin_level_1_idle": { w: 96, h: 96 },
      "building_castle_level_1_idle": { w: 256, h: 256 },
    };
    const s = specs[name];
    const dimMatch = meta.width === s.w && meta.height === s.h;
    console.log(`Dimension match spec (${s.w}×${s.h}): ${dimMatch ? "YES" : "NO"}`);

  } catch (err) {
    console.error("ERROR reading file:", err.message);
  }
}
