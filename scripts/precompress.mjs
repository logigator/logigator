// Writes a Brotli sidecar (`<file>.br`) beside every compressible file of the
// given directories, for a file server that picks it by `Accept-Encoding`.
//
//   node scripts/precompress.mjs dist/logigator-editor/browser
//
// No `.gz`: Cloudflare accepts Brotli, and the origin compresses for anyone
// who does not. Source maps are left out, since no visitor loads them.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';

const COMPRESSIBLE = /\.(?:js|css|wasm|svg|md)$/;

const compress = promisify(brotliCompress);

async function precompress(directory) {
  const files = (await readdir(directory, { recursive: true })).filter((file) =>
    COMPRESSIBLE.test(file)
  );
  if (files.length === 0) {
    throw new Error(`${directory} holds nothing to compress`);
  }
  let before = 0;
  let after = 0;
  await Promise.all(
    files.map(async (file) => {
      const path = join(directory, file);
      const source = await readFile(path);
      const compressed = await compress(source, {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
          [constants.BROTLI_PARAM_SIZE_HINT]: source.length
        }
      });
      await writeFile(`${path}.br`, compressed);
      before += source.length;
      after += compressed.length;
    })
  );
  const kB = (bytes) => `${Math.round(bytes / 1000)} kB`;
  console.log(
    `${directory}: ${files.length} files, ${kB(before)} → ${kB(after)}`
  );
}

const directories = process.argv.slice(2);
if (directories.length === 0) {
  throw new Error('usage: precompress.mjs <directory>…');
}
for (const directory of directories) {
  await precompress(directory);
}
