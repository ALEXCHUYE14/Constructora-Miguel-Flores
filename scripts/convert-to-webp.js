// Requires: npm install sharp
// Usage: node scripts/convert-to-webp.js img

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const dir = process.argv[2] || 'img';

async function convert(file) {
  const ext = path.extname(file).toLowerCase();
  const base = path.join(dir, file);
  const out = path.join(dir, path.basename(file, ext) + '.webp');
  try {
    if (ext === '.svg') {
      const buffer = fs.readFileSync(base);
      await sharp(buffer).webp({quality: 80}).toFile(out);
    } else if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
      await sharp(base).resize({ width: 1600 }).webp({quality: 80}).toFile(out);
    }
    console.log('Converted', file, '->', path.basename(out));
  } catch (err) {
    console.error('Failed', file, err.message);
  }
}

(async () => {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const ext = path.extname(f).toLowerCase();
    if (['.svg', '.jpg', '.jpeg', '.png'].includes(ext)) await convert(f);
  }
})();
