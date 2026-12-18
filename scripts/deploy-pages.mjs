// Builds the static site and publishes out/ to the gh-pages branch, which GitHub Pages serves.
// Usage: npm run deploy   (needs push access to origin; GITTOKEN in .env.local is used if set)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });
const remote = execFileSync('git', ['remote', 'get-url', 'origin']).toString().trim();

let token = process.env.GITTOKEN;
if (!token && existsSync('.env.local')) {
  token = readFileSync('.env.local', 'utf8').match(/^GITTOKEN=["']?([^"'\r\n]+)/m)?.[1];
}
const auth = token
  ? ['-c', `http.https://github.com/.extraheader=AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`]
  : [];

run('npm', ['run', 'export']);
const git = (...a) => run('git', a, { cwd: 'out' });
git('init', '-q', '-b', 'gh-pages');
git('add', '-A');
git('-c', 'user.name=ValGrow Bot', '-c', 'user.email=bot@valgrowlabs.com', 'commit', '-q', '-m', `Deploy ${new Date().toISOString()}`);
run('git', [...auth, 'push', '--force', remote, 'gh-pages'], { cwd: 'out' });
console.log('\nPublished to gh-pages.');
