import fs from 'node:fs';
import path from 'node:path';

const targets = ['apps/web/dist', 'apps/admin/dist', 'dist'];
for (const target of targets) {
  const full = path.resolve(process.cwd(), target);
  if (fs.existsSync(full)) {
    fs.rmSync(full, { recursive: true, force: true });
    console.log(`Removed ${target}`);
  }
}
