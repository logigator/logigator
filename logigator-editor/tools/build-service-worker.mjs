// Adds the service worker to a finished production build of the editor:
//
//   node logigator-editor/tools/build-service-worker.mjs
//
// `sw.js` is the worker with the list of files it stores, and
// `remove-sw.js` the one that takes it out of the browsers again. Only a build
// made with `SERVICE_WORKER` defined as true registers either.
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { getManifest, injectManifest } from 'workbox-build';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const source = path('../src/service-worker/');
const output = path('../../dist/logigator-editor/browser/');

/** Names that change with their content, as in the `Caddyfile`. */
const HASHED_FILE = /^(?:media\/|[^/]+-[A-Za-z0-9_-]{8}\.(?:js|css)$)/;

const files = {
  globDirectory: output,
  // A larger file is left out with a mere warning.
  maximumFileSizeToCacheInBytes: 16 * 1024 * 1024,
  dontCacheBustURLsMatching: HASHED_FILE
};

function checked({ warnings, count, size }, what) {
  if (warnings.length > 0) throw new Error(warnings.join('\n'));
  if (count === 0) throw new Error(`${output} holds no ${what}`);
  console.log(`${what}: ${count} files, ${Math.round(size / 1000)} kB`);
}

function bundle(entry, outfile, define = {}) {
  return build({
    entryPoints: [join(source, entry)],
    outfile,
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2022',
    define: { 'process.env.NODE_ENV': '"production"', ...define }
  });
}

const screenshots = await getManifest({
  ...files,
  globPatterns: ['media/*.webp']
});
checked(screenshots, 'screenshots');

const scratch = await mkdtemp(join(tmpdir(), 'service-worker-'));
try {
  const bundled = join(scratch, 'worker.js');
  await bundle('worker.ts', bundled, {
    SCREENSHOTS: JSON.stringify(
      screenshots.manifestEntries.map(({ url }) => url)
    )
  });
  const stored = await injectManifest({
    ...files,
    swSrc: bundled,
    swDest: join(output, 'sw.js'),
    globPatterns: [
      'index.html',
      '*.{js,css}',
      'media/*.{md,wasm,woff2,svg}',
      '*.{ico,png,webmanifest}'
    ],
    // The icon font's SVG version, which no supported browser asks for.
    globIgnores: ['media/Phosphor-*.svg', 'sw.js', 'remove-sw.js']
  });
  checked(stored, 'stored files');
} finally {
  await rm(scratch, { recursive: true });
}
await bundle('removal-worker.ts', join(output, 'remove-sw.js'));
