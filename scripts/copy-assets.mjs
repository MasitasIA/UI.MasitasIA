import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const srcRoot = resolve(process.cwd(), 'src');
const distRoot = resolve(process.cwd(), 'dist');

function walk(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (entry === 'examples') continue;
      walk(full);
    } else if (/\.(css|woff2|txt)$/.test(entry)) {
      const rel = relative(srcRoot, full);
      const dest = join(distRoot, rel);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(full, dest);
    }
  }
}

walk(srcRoot);

const rootLicense = resolve(process.cwd(), '../../LICENSE');
if (existsSync(rootLicense)) {
  copyFileSync(rootLicense, join(distRoot, 'LICENSE'));
  copyFileSync(rootLicense, resolve(process.cwd(), 'LICENSE'));
}
