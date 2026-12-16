// Prepare only the public website assets for Sites (default) or Cloudflare Pages.
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2] || 'sites';
const publishLessons = true;
const publishHome = false;
const hideLessons = target === 'cloudflare' && !publishLessons;
if (!['sites', 'cloudflare'].includes(target) || process.argv.length > 3) {
  throw new Error('Usage: node tools/prepare_site.mjs [sites|cloudflare]');
}
const folder = target === 'cloudflare' ? 'cloudflare' : 'sprachpfad';
const checkout = path.join(root, 'hosting', folder);
const output = path.join(checkout, 'dist');
if (target === 'sites') {
  const manifest = JSON.parse(await readFile(path.join(root, '.openai', 'hosting.json'), 'utf8'));
  if (!manifest.project_id || manifest.static?.directory !== 'dist') throw new Error('Missing static hosting configuration.');
}
// Restrict cleanup to this generated directory; preserve the source and hosting Git history.
if (path.relative(root, output) !== path.join('hosting', folder, 'dist')) throw new Error('Invalid output directory.');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
if (target === 'sites') {
  await mkdir(path.join(checkout, '.openai'), { recursive: true });
  await cp(path.join(root, '.openai', 'hosting.json'), path.join(checkout, '.openai', 'hosting.json'));
}
for (const asset of ['index.html', 'about.html', 'privacy.html', 'terms.html', 'study-worker.js', 'manifest.webmanifest', 'app-icon.svg', 'css', 'js', 'data', 'audio']) {
  await cp(path.join(root, asset), path.join(output, asset), { recursive: true });
}
await cp(path.join(root, 'LICENSE'), path.join(output, 'LICENSE.txt'));

const indexFile = path.join(output, 'index.html');
if (hideLessons) {
  const source = await readFile(indexFile, 'utf8');
  const flashcards = source.match(/<a href="#\/karten" data-nav="karten">[^\r\n]+?<\/a>/)?.[0];
  const lessonLinks = /<a href="#\/roadmap" data-nav="lessons">[^\r\n]+?<\/a>/g;
  if (!flashcards || [...source.matchAll(lessonLinks)].length !== 2) throw new Error('Expected a Lessons link in each navigation menu.');
  const index = source.replace(lessonLinks, '')
    .replace('grammar lessons, original practice workbooks', 'original practice workbooks')
    .replace('Grammar lessons, original practice workbooks', 'Original practice workbooks')
    .replace('with grammar lessons, listening, flashcards and mock tests', 'with exercises, listening, flashcards and mock tests');
  await writeFile(indexFile, index);
}
if (target === 'cloudflare') {
  if (!publishHome) {
    const source = await readFile(indexFile, 'utf8');
    const homeLinks = /<a href="#\/" data-nav="home">[^\r\n]+?<\/a>/g;
    if ([...source.matchAll(homeLinks)].length !== 1) throw new Error('Expected the local Home link in the navigation menu.');
    await writeFile(indexFile, source.replace(homeLinks, '')
      .replace('class="logo" href="#/" aria-label="Sprachpfad home"', 'class="logo" href="#/karten" aria-label="Sprachpfad flashcards"'));
  }
  await writeFile(path.join(output, 'js/site-features.js'),
    `export const lessonsEnabled = ${publishLessons};\nexport const homeEnabled = ${publishHome};\n`);
}

// Version the complete module graph together. Updating just main.js can leave
// returning visitors with cached views and a router from a previous release.
async function moduleFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === 'vendor') continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await moduleFiles(file));
    else if (entry.name.endsWith('.js')) files.push(file);
  }
  return files.sort();
}
const modules = await Promise.all((await moduleFiles(path.join(output, 'js')))
  .map(async file => ({ file, text: await readFile(file, 'utf8') })));
const staticAssets = (await Promise.all(['css', 'data'].map(async dir =>
  (await readdir(path.join(output, dir))).map(file => `${dir}/${file}`)))).flat();
const sources = await Promise.all(['index.html', 'audio/index.json', 'study-worker.js', 'manifest.webmanifest', 'app-icon.svg', ...staticAssets]
  .map(file => readFile(path.join(output, file))));
const hash = createHash('sha256');
for (const file of [...modules.map(item => item.text), ...sources]) hash.update(file);
const version = hash.digest('hex').slice(0, 12);
for (const { file, text } of modules) {
  const versioned = text.replace(/((?:from\s*|import\s*\()\s*["'])(\.\.?\/[^"'?#]+\.js)(?:\?[^"']*)?(["'])/g,
    (_, prefix, source, quote) => `${prefix}${source}?v=${version}${quote}`);
  await writeFile(file, versioned);
}
const index = (await readFile(indexFile, 'utf8'))
  .replace(/((?:src|href)=")(js\/(?:main|theme-init)\.js|css\/[^"?]+\.css)(?:\?[^"]*)?"/g,
    (_, attribute, file) => `${attribute}${file}?v=${version}"`);
await writeFile(indexFile, index);
async function measure(directory) {
  let files = 0, bytes = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      const child = await measure(fullPath);
      files += child.files; bytes += child.bytes;
    } else {
      files++; bytes += (await stat(fullPath)).size;
    }
  }
  return { files, bytes };
}
console.log(JSON.stringify({ target, checkout, output, ...await measure(output) }, null, 2));
