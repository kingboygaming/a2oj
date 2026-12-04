import sharp from "sharp";
import fs from "fs";
import path from "path";

const outputDir = "D:\\a2clttoj\\public\\assets\\prototype";
const previewDir = "D:\\a2clttoj\\public\\assets\\prototype\\preview";

const assets = [
  { name: "troop_infantry_idle", w: 128, h: 128 },
  { name: "monster_goblin_level_1_idle", w: 96, h: 96 },
  { name: "building_castle_level_1_idle", w: 256, h: 256 },
];

fs.mkdirSync(previewDir, { recursive: true });

for (const asset of assets) {
  const src = path.join(outputDir, `${asset.name}.png`);
  if (!fs.existsSync(src)) continue;

  // Preview on light background (white)
  const lightBg = await sharp({
    create: { width: asset.w, height: asset.h, channels: 3, background: { r: 255, g: 255, b: 255 } },
  }).png().toBuffer();

  await sharp(src)
    .composite([
      { input: lightBg, top: 0, left: 0 },
      { input: src, top: 0, left: 0 },
    ])
    .png()
    .toFile(path.join(previewDir, `${asset.name}_preview_light.png`));

  // Preview on dark background (black)
  const darkBg = await sharp({
    create: { width: asset.w, height: asset.h, channels: 3, background: { r: 30, g: 30, b: 30 } },
  }).png().toBuffer();

  await sharp(src)
    .composite([
      { input: darkBg, top: 0, left: 0 },
      { input: src, top: 0, left: 0 },
    ])
    .png()
    .toFile(path.join(previewDir, `${asset.name}_preview_dark.png`));

  console.log(`Previews created for ${asset.name}`);
}

console.log("\nAll previews saved to:", previewDir);
