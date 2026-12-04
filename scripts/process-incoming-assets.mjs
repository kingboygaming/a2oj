import sharp from "sharp";
import fs from "fs";
import path from "path";
import { STAGE4_ASSETS } from "./stage4-asset-specs.mjs";

const OUT_DIR = "D:\\a2clttoj\\public\\assets\\prototype";
const INCOMING_DIR = path.join(OUT_DIR, "incoming");
const TOLERANCE = 55;
const FEATHER = 35;

/**
 * Flood-fill background removal starting from image borders so interior light/white
 * details on buildings, crystals, or banners are preserved.
 */
function removeBackgroundFloodFill(raw, width, height) {
  const total = width * height;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);

  // Sample average corner RGB as background reference
  const corners = [0, width - 1, (height - 1) * width, total - 1];
  let refR = 0, refG = 0, refB = 0;
  for (const idx of corners) {
    refR += raw[idx * 4];
    refG += raw[idx * 4 + 1];
    refB += raw[idx * 4 + 2];
  }
  refR /= 4;
  refG /= 4;
  refB /= 4;

  const colorDist = (idx) => {
    const o = idx * 4;
    const dr = raw[o] - refR;
    const dg = raw[o + 1] - refG;
    const db = raw[o + 2] - refB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  const tryEnqueue = (idx) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    if (raw[idx * 4 + 3] === 0 || colorDist(idx) <= TOLERANCE + FEATHER) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x);
    tryEnqueue((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    tryEnqueue(y * width);
    tryEnqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) tryEnqueue(idx - 1);
    if (x < width - 1) tryEnqueue(idx + 1);
    if (y > 0) tryEnqueue(idx - width);
    if (y < height - 1) tryEnqueue(idx + width);
  }

  for (let i = 0; i < total; i++) {
    if (!bg[i]) continue;
    const d = colorDist(i);
    if (d <= TOLERANCE) {
      raw[i * 4 + 3] = 0;
    } else {
      const alphaFactor = Math.min(1, Math.max(0, (d - TOLERANCE) / FEATHER));
      raw[i * 4 + 3] = Math.round(raw[i * 4 + 3] * alphaFactor);
    }
  }
}

async function main() {
  const force = process.argv.includes("--force");
  let processed = 0;
  let skippedExisting = 0;
  let waitingSource = 0;

  console.log("=== STAGE 4 BULK INCOMING PROCESSOR ===");
  for (const spec of STAGE4_ASSETS) {
    const outPath = path.join(OUT_DIR, `${spec.id}.png`);
    if (fs.existsSync(outPath) && !force) {
      skippedExisting++;
      continue;
    }

    const candidates = [
      path.join(INCOMING_DIR, `${spec.id}.png`),
      path.join(INCOMING_DIR, `${spec.id}_raw.png`),
    ];
    const srcPath = candidates.find((p) => fs.existsSync(p));
    if (!srcPath) {
      waitingSource++;
      continue;
    }

    const img = sharp(srcPath).ensureAlpha();
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const buf = Buffer.from(data);

    if (spec.alphaMode === "transparent") {
      // Only run flood-fill if source is opaque (has <1% transparent pixels)
      let existingTrans = 0;
      for (let i = 0; i < info.width * info.height; i++) {
        if (buf[i * 4 + 3] === 0) existingTrans++;
      }
      if (existingTrans / (info.width * info.height) < 0.01) {
        removeBackgroundFloodFill(buf, info.width, info.height);
      }
    }

    await sharp(buf, { raw: { width: info.width, height: info.height, channels: 4 } })
      .resize(spec.w, spec.h, {
        fit: spec.fit,
        background: spec.alphaMode === "transparent"
          ? { r: 0, g: 0, b: 0, alpha: 0 }
          : { r: 0, g: 0, b: 0, alpha: 1 },
      })
      .png({ compressionLevel: 9 })
      .toFile(outPath);

    processed++;
    console.log(`✅ Processed: ${spec.id}.png (${spec.w}x${spec.h}, ${spec.alphaMode})`);
  }

  console.log(`\nSummary: processed=${processed}, already_produced=${skippedExisting}, waiting_source=${waitingSource}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
