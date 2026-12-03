import ts from 'typescript';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { renderCatalog } from './render-catalog.mjs';

const root = resolve(new URL('..', import.meta.url).pathname);
const out = resolve(root, 'dist');
await rm(out, { recursive:true, force:true });
await mkdir(resolve(out, 'src'), { recursive:true });
await cp(resolve(root, 'public'), out, { recursive:true });
await cp(resolve(root, 'index.html'), resolve(out, 'index.html'));
await cp(resolve(root, 'src/style.css'), resolve(out, 'src/style.css'));

for (const file of ['artworks.ts','collection-added.ts','periods.ts','main.ts']) {
  const input = await readFile(resolve(root, 'src', file), 'utf8');
  const result = ts.transpileModule(input, { compilerOptions:{ target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.ESNext } });
  await writeFile(resolve(out, 'src', file.replace(/\.ts$/, '.js')), result.outputText);
}

let html = await readFile(resolve(out, 'index.html'), 'utf8');
html = html.replace('/src/main.ts','/src/main.js').replaceAll('"/src/', '"./src/').replaceAll('"/vendor/', '"./vendor/');
for (const asset of ['src/style.css', 'src/main.js']) {
  const hash = createHash('sha256').update(await readFile(resolve(out, asset))).digest('hex').slice(0, 10);
  html = html.replace(`"./${asset}"`, `"./${asset}?v=${hash}"`);
}
await writeFile(resolve(out, 'index.html'), html);
await writeFile(resolve(out, '.nojekyll'), '');
await renderCatalog(out);
console.log('Static fallback build created at dist/');
