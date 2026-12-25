// web-ext lints for Firefox and asks for two keys a Chrome manifest has no use
// for. Every other error it finds in the Chrome build still fails.
//
// Usage: npm run lint:chrome

import webExt from 'web-ext';

const FIREFOX_ONLY = new Set(['ADDON_ID_REQUIRED', 'BACKGROUND_SERVICE_WORKER_NOFALLBACK']);

const { errors, warnings } = await webExt.cmd.lint(
  { sourceDir: 'chrome', selfHosted: true, output: 'none' },
  { shouldExitProgram: false }
);
const found = errors.filter((e) => !FIREFOX_ONLY.has(e.code));
for (const e of found) console.error(`${e.code} in ${e.file}: ${e.message}`);
console.log(`chrome: ${found.length} errors, ${warnings.length} warnings about APIs Firefox lacks`);
process.exitCode = found.length > 0 ? 1 : 0;
