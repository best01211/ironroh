import fs from 'node:fs';
import path from 'node:path';

const root = path.join(process.cwd(), 'public', 'photos');
const out = path.join(process.cwd(), 'lib', 'photos.generated.json');
const IMG = /\.(jpe?g|png|webp|avif)$/i;
const items = [];
let hero = null;

if (fs.existsSync(root)) {
  for (const f of fs.readdirSync(root)) {
    if (/^hero\.(jpe?g|png|webp|avif)$/i.test(f)) hero = `/photos/${f}`;
  }
  for (const dir of fs.readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const m = dir.name.match(/^(\d{4}-\d{2}-\d{2})/);
    if (!m) continue;
    for (const file of fs.readdirSync(path.join(root, dir.name)).sort()) {
      if (!IMG.test(file)) continue;
      items.push({
        id: `${dir.name}/${file}`,
        date: m[1],
        best: /^best/i.test(file),
        src: `/photos/${encodeURIComponent(dir.name)}/${encodeURIComponent(file)}`,
      });
    }
  }
}

fs.writeFileSync(out, JSON.stringify({ hero, items }, null, 1));
console.log(`photos: ${items.length}, hero: ${hero || 'none'}`);
