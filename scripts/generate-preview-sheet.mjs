import sharp from "sharp";
import fs from "fs";
import path from "path";
import { STAGE4_ASSETS } from "./stage4-asset-specs.mjs";

const base = "D:\\a2clttoj\\public\\assets\\prototype";
const outDir = path.join(base, "preview");
fs.mkdirSync(outDir, { recursive: true });

const assets = STAGE4_ASSETS.filter((a) => fs.existsSync(path.join(base, `${a.id}.png`)));

const CELL = 280;
const PAD = 16;
const LABEL_H = 28;
const MAX_COLS = assets.length <= 15 ? assets.length : 8;

async function makeSheet(bg, suffix) {
  const cols = Math.max(1, Math.min(MAX_COLS, assets.length));
  const rows = Math.max(1, Math.ceil(assets.length / cols));
  const sheetW = CELL * cols;
  const sheetH = (CELL + LABEL_H) * rows;
  const composites = [];

  for (let i = 0; i < assets.length; i++) {
    const a = assets[i];
    const src = path.join(base, `${a.id}.png`);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const buf = await sharp(src)
      .resize(a.w, a.h, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    composites.push({
      input: buf,
      left: col * CELL + Math.round((CELL - a.w) / 2),
      top: row * (CELL + LABEL_H) + PAD,
    });
  }

  await sharp({
    create: {
      width: sheetW,
      height: sheetH,
      channels: 3,
      background: bg,
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(outDir, `preview_sheet_${suffix}.png`));

  console.log(`Created: preview_sheet_${suffix}.png (${sheetW}x${sheetH}, ${assets.length} assets)`);
}

await makeSheet({ r: 240, g: 240, b: 240 }, "light");
await makeSheet({ r: 35, g: 40, b: 48 }, "dark");
console.log("Done.");
