// Builds a static copy of the site into out/, ready to upload to any web host.
// The /api/demo route needs a server, so it is set aside for the build and put back afterwards;
// on a static host the demo form falls back to the visitor's email app (NEXT_PUBLIC_DEMO_EMAIL).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const api = 'src/app/api';
const parked = 'api.export-parked';
const moved = existsSync(api);
if (moved) renameSync(api, parked);
let status = 1;
try {
  const r = spawnSync('npx', ['next', 'build'], {
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: '1' },
  });
  status = r.status ?? 1;
} finally {
  if (moved) renameSync(parked, api);
}
// Static hosts (GitHub Pages included) pick the file type from the extension: give the share image one.
if (status === 0 && existsSync('out/opengraph-image')) {
  renameSync('out/opengraph-image', 'out/opengraph-image.png');
  for (const f of readdirSync('out').filter((n) => n.endsWith('.html'))) {
    const html = readFileSync(`out/${f}`, 'utf8');
    writeFileSync(`out/${f}`, html.replaceAll('/opengraph-image?', '/opengraph-image.png?'));
  }
}
if (status === 0) console.log('\nStatic site ready in out/: upload the contents of that folder.');
process.exit(status);
