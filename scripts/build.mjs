import { cp, mkdir, writeFile } from 'node:fs/promises';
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
await cp(join(root, 'assets'), join(output, 'assets'), { recursive: true });
await writeFile(join(output, '.nojekyll'), '');
console.log('Static site built in dist/');
