import { copyFile, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesRoot = path.join(frontendRoot, 'src', 'pages');
const stylesRoot = path.join(frontendRoot, 'src', 'styles');
const assetsRoot = path.join(frontendRoot, 'src', 'assets');
const browserScriptsRoot = path.join(frontendRoot, 'src', 'scripts');
const distRoot = path.join(frontendRoot, 'dist');

async function findHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await findHtmlFiles(entryPath));
    if (entry.isFile() && entry.name.endsWith('.html')) files.push(entryPath);
  }

  return files;
}

await rm(distRoot, { recursive: true, force: true });
await mkdir(distRoot, { recursive: true });
await cp(stylesRoot, path.join(distRoot, 'styles'), { recursive: true });
await cp(assetsRoot, path.join(distRoot, 'assets'), { recursive: true });
await cp(browserScriptsRoot, path.join(distRoot, 'scripts'), { recursive: true });
const sourceHtmlFiles = await findHtmlFiles(pagesRoot);
const manifest = [];

for (const sourceFile of sourceHtmlFiles) {
  const relativeFile = path.relative(pagesRoot, sourceFile);
  const outputFile = path.join(distRoot, relativeFile);
  await mkdir(path.dirname(outputFile), { recursive: true });

  const source = await readFile(sourceFile, 'utf8');
  if (!source.toLowerCase().includes('<html')) {
    throw new Error('Invalid HTML entry point: ' + path.relative(frontendRoot, sourceFile));
  }

  const normalizedFile = relativeFile.split(path.sep).join('/');
  const browserScript = normalizedFile === 'shared/login/index.html' ? '/scripts/demo-login.js' : '/scripts/auth-guard.js';
  const demoNotice = '<div role="note" style="position:fixed;right:12px;bottom:12px;z-index:9999;padding:8px 12px;border-radius:8px;background:#332e3b;color:#fff;font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 2px 8px #0003">DEMO ENVIRONMENT · All records are fictional</div>';
  const publishedSource = source.replace(/<\/body\s*>/i, demoNotice + '<script src="' + browserScript + '" defer></script></body>');
  if (publishedSource === source) throw new Error('Missing closing body tag: ' + relativeFile);
  await writeFile(outputFile, publishedSource);

  manifest.push({
    file: normalizedFile,
    bytes: Buffer.byteLength(publishedSource)
  });
}

await writeFile(
  path.join(distRoot, 'index.html'),
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/shared/login/"><title>ComplEAT Demo</title></head><body><a href="/shared/login/">Open the ComplEAT demo</a></body></html>\n'
);

await writeFile(
  path.join(distRoot, 'build-manifest.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), pages: manifest }, null, 2) + '\n'
);

console.log('Built ' + manifest.length + ' HTML page(s) into ' + path.relative(process.cwd(), distRoot));
