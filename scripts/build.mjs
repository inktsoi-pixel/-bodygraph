import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const file of ['index.html', 'app.js', 'styles.css']) {
  await cp(join(root, file), join(output, file));
}
await cp(join(root, 'engine'), join(output, 'engine'), {
  recursive: true,
  filter: source => !source.endsWith('.md') && !source.endsWith('.json')
});
await cp(
  join(root, 'node_modules/astronomy-engine/esm/astronomy.js'),
  join(output, 'node_modules/astronomy-engine/esm/astronomy.js')
);
await cp(
  join(root, 'node_modules/@photostructure/tz-lookup/tz.js'),
  join(output, 'node_modules/@photostructure/tz-lookup/tz.js')
);
console.log('Static site built in dist/');
