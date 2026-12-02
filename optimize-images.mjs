import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const imageFolder = path.join("public", "images");
const outputFolder = path.join(imageFolder, "optimized");

const images = [
  "hero-weekly-plan.jpg",
  "feature-goal-builder.jpg",
  "feature-growth-plan.jpg",
  "feature-monday-checkin.jpg",
  "playbook-rebooking.jpg",
  "playbook-referrals.jpg",
  "playbook-reviews.jpg",
  "team-workshop.jpg",
];

const widths = [480, 800, 1200, 1600];

await fs.mkdir(outputFolder, { recursive: true });

for (const image of images) {
  const inputPath = path.join(imageFolder, image);
  const metadata = await sharp(inputPath).metadata();

  const baseName = path.parse(image).name;
  const generatedWidths = new Set();

  console.log(`\nOptimizing ${image}...`);

  for (const width of widths) {
    const actualWidth = Math.min(width, metadata.width);

    if (generatedWidths.has(actualWidth)) continue;
    generatedWidths.add(actualWidth);

    const outputPath = path.join(
      outputFolder,
      `${baseName}-${actualWidth}.webp`,
    );

    await sharp(inputPath)
      .resize({ width: actualWidth, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(outputPath);

    const stats = await fs.stat(outputPath);

    console.log(`${actualWidth}px: ${(stats.size / 1024).toFixed(1)} KB`);
  }
}

console.log("\nAll images optimized successfully!");
