import sharp from "sharp";

const inputPath = "D:\\a2clttoj\\public\\assets\\prototype\\Model.png";

try {
  const metadata = await sharp(inputPath).metadata();
  console.log(JSON.stringify(metadata, null, 2));
} catch (err) {
  console.error("ERROR:", err.message);
}
