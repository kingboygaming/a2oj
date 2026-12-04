import sharp from "sharp";
import fs from "fs";

const inputPath = "D:\\a2clttoj\\public\\assets\\prototype\\Model.png";

// Probe horizontal color bands to find subject boundaries
// Sample middle row colors at regular intervals
const metadata = await sharp(inputPath).metadata();
console.log(`Image: ${metadata.width}x${metadata.height}`);

// Sample vertical line at middle height to find subject transitions
const y = Math.floor(metadata.height / 2);
const strip = await sharp(inputPath)
  .extract({ left: 0, top: y, width: metadata.width, height: 1 })
  .raw()
  .toBuffer();

console.log("\nColor sampling along horizontal center line (every 50px):");
console.log("x    | R   G   B | Description");
console.log("-----|-------|----------------------------");

let lastR = -1, lastG = -1, lastB = -1;
let segmentStart = 0;
const segments = [];

for (let x = 0; x < metadata.width; x += 50) {
  const idx = x * 3;
  const r = strip[idx];
  const g = strip[idx + 1];
  const b = strip[idx + 2];
  
  const isBackground = r > 230 && g > 230 && b > 230;
  const desc = isBackground ? "BACKGROUND" : "SUBJECT";
  
  if (x % 100 === 0 || isBackground !== (lastR > 230 && lastG > 230 && lastB > 230)) {
    console.log(`${x.toString().padStart(4)} | ${r.toString().padStart(3)} ${g.toString().padStart(3)} ${b.toString().padStart(3)} | ${desc}`);
  }
  
  lastR = r; lastG = g; lastB = b;
}

// Also probe vertical center line to find top/bottom of subjects
const xCenter = Math.floor(metadata.width / 2);
const vStrip = await sharp(inputPath)
  .extract({ left: xCenter, top: 0, width: 1, height: metadata.height })
  .raw()
  .toBuffer();

console.log("\nColor sampling along vertical center line (every 50px):");
console.log("y    | R   G   B | Description");
console.log("-----|-------|----------------------------");

for (let y2 = 0; y2 < metadata.height; y2 += 50) {
  const idx = y2 * 3;
  const r = vStrip[idx];
  const g = vStrip[idx + 1];
  const b = vStrip[idx + 2];
  
  const isBackground = r > 230 && g > 230 && b > 230;
  const desc = isBackground ? "BACKGROUND" : "SUBJECT";
  
  if (y2 % 100 === 0 || isBackground !== (lastR > 230 && lastG > 230 && lastB > 230)) {
    console.log(`${y2.toString().padStart(4)} | ${r.toString().padStart(3)} ${g.toString().padStart(3)} ${b.toString().padStart(3)} | ${desc}`);
  }
  
  lastR = r; lastG = g; lastB = b;
}
