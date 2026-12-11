const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const dir = path.resolve('.studio');
for (const name of ['cache', 'tmp', 'config']) fs.mkdirSync(path.join(dir, name), { recursive: true });
process.env.TMPDIR = path.join(dir, 'tmp');

async function launch() {
  return chromium.launch({
    executablePath: process.env.CHROME || path.join(os.homedir(), '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
    args: ['--disable-accelerated-2d-canvas', '--disable-gpu-compositing', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader', '--no-first-run'],
    env: { ...process.env, HOME: dir, XDG_CONFIG_HOME: path.join(dir,'config'), XDG_CACHE_HOME: path.join(dir,'cache') }
  });
}
module.exports = { launch, dir };
