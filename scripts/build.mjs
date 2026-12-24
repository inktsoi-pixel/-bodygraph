import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist');

await mkdir(output, { recursive: true });

for (const file of ['index.html', 'app.js', 'styles.css']) {
  await cp(join(root, file), join(output, file));
}
await cp(join(root, 'engine'), join(output, 'engine'), {
  recursive: true,
  filter: source => !source.endsWith('.md') && !source.endsWith('.json')
});
await mkdir(join(output, 'vendor'), { recursive: true });
await cp(
  join(root, 'node_modules/astronomy-engine/esm/astronomy.js'),
  join(output, 'vendor/astronomy.js')
);
await cp(
  join(root, 'node_modules/@photostructure/tz-lookup/tz.js'),
  join(output, 'vendor/tz.js')
);

const ephemerisPath = join(output, 'engine/ephemeris-browser.js');
const ephemerisSource = await readFile(ephemerisPath, 'utf8');
await writeFile(ephemerisPath, ephemerisSource.replace('../node_modules/astronomy-engine/esm/astronomy.js', '../vendor/astronomy.js'));
const indexPath = join(output, 'index.html');
const indexSource = await readFile(indexPath, 'utf8');
await writeFile(indexPath, indexSource.replace('node_modules/@photostructure/tz-lookup/tz.js', 'vendor/tz.js'));
await writeFile(join(output, '.nojekyll'), '');
console.log('Static site built in dist/');
