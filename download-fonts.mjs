import fs from 'node:fs/promises';
import path from 'node:path';

const outputFolder = path.join('public', 'fonts');

const userAgent =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

await fs.mkdir(outputFolder, { recursive: true });

const fonts = [
  { weight: 400, filename: 'inter-regular.woff2' },
  { weight: 700, filename: 'inter-bold.woff2' },
];

for (const font of fonts) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Inter:wght@${font.weight}&display=swap`;

  const cssResponse = await fetch(cssUrl, {
    headers: { 'User-Agent': userAgent },
  });

  if (!cssResponse.ok) {
    throw new Error(`Could not retrieve Inter ${font.weight} CSS`);
  }

  const css = await cssResponse.text();

  const latinBlock = css
    .split('}')
    .find(block =>
      block.includes('U+0000-00FF') && block.includes('src:')
    );

  if (!latinBlock) {
    throw new Error(`Could not find Latin font ${font.weight}`);
  }

  const match = latinBlock.match(/url\((https:\/\/[^)]+\.woff2)\)/);

  if (!match) {
    throw new Error(`Could not find WOFF2 URL for ${font.weight}`);
  }

  const response = await fetch(match[1]);

  if (!response.ok) {
    throw new Error(`Could not download ${font.filename}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  await fs.writeFile(path.join(outputFolder, font.filename), buffer);

  console.log(`${font.filename}: ${(buffer.length / 1024).toFixed(1)} KB`);
}

console.log('Both Inter font files downloaded successfully!');