import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'dist-pages');

const rawOrigin = (process.env.PAGES_ORIGIN || 'https://zjsnaaonb.github.io').replace(/\/+$/, '');
const rawBase = process.env.PAGES_BASE ?? '/project-refract-arg';
const basePrefix = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

const SITES = [
  { filter: '@refract/hub-archive', dir: 'sites/hub-archive', mount: '', envKey: 'VITE_URL_HUB' },
  { filter: '@refract/branch-alpha', dir: 'sites/branch-alpha-bbs', mount: 'alpha', envKey: 'VITE_URL_ALPHA' },
  { filter: '@refract/branch-beta', dir: 'sites/branch-beta-station', mount: 'beta', envKey: 'VITE_URL_BETA' },
  { filter: '@refract/branch-gamma', dir: 'sites/branch-gamma-chronicle', mount: 'gamma', envKey: 'VITE_URL_GAMMA' },
  { filter: '@refract/branch-delta', dir: 'sites/branch-delta-blog', mount: 'delta', envKey: 'VITE_URL_DELTA' },
  { filter: '@refract/branch-epsilon', dir: 'sites/branch-epsilon-cable', mount: 'epsilon', envKey: 'VITE_URL_EPSILON' },
  { filter: '@refract/branch-zeta', dir: 'sites/branch-zeta-auction', mount: 'zeta', envKey: 'VITE_URL_ZETA' },
];

const sharedUrlEnv = {};
for (const site of SITES) {
  const subPath = site.mount ? `${basePrefix}/${site.mount}/` : `${basePrefix}/`;
  sharedUrlEnv[site.envKey] = `${rawOrigin}${subPath}`;
}

console.log('[PAGES BUILD] Target URLs:');
for (const [k, v] of Object.entries(sharedUrlEnv)) {
  console.log(`  ${k} = ${v}`);
}

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

for (const site of SITES) {
  const viteBase = site.mount ? `${basePrefix}/${site.mount}/` : `${basePrefix}/`;
  console.log(`\n[PAGES BUILD] Building ${site.filter} (base=${viteBase})...`);

  const res = spawnSync('pnpm', ['--filter', site.filter, 'build'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      ...sharedUrlEnv,
      VITE_BASE_PATH: viteBase,
    },
  });

  if (res.status !== 0) {
    console.error(`[PAGES BUILD FAILED] ${site.filter} exited with ${res.status}`);
    process.exit(res.status ?? 1);
  }

  const srcDist = path.join(ROOT, site.dir, 'dist');
  const destDir = site.mount ? path.join(OUT_DIR, site.mount) : OUT_DIR;
  mkdirSync(destDir, { recursive: true });
  cpSync(srcDist, destDir, { recursive: true });
}

writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');
console.log(`\n[PAGES BUILD OK] Assembled all 7 standalone sites into ${OUT_DIR}`);
