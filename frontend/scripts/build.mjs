import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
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

const tailwindCli = path.join(frontendRoot, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
const tailwindBuild = spawnSync(process.execPath, [
  tailwindCli,
  '--input', 'src/styles/tailwind.css',
  '--output', 'dist/styles/utilities.css',
  '--config', 'tailwind.config.cjs',
  '--minify'
], { cwd: frontendRoot, encoding: 'utf8' });
if (tailwindBuild.stdout) process.stdout.write(tailwindBuild.stdout);
if (tailwindBuild.stderr) process.stderr.write(tailwindBuild.stderr);
if (tailwindBuild.error) throw tailwindBuild.error;
if (tailwindBuild.status !== 0) throw new Error('Tailwind CSS compilation failed.');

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
  const themeLinkPattern = /<link\b[^>]*href=["'][^"']*theme\.css["'][^>]*>/i;
  if (!themeLinkPattern.test(source)) throw new Error('Missing theme stylesheet link: ' + relativeFile);

  const localSource = source
    .replace(/<script\b(?=[^>]*\bsrc=["']https:\/\/cdn\.tailwindcss\.com["'])[^>]*>\s*<\/script>/gi, '')
    .replace(/<script\b(?=[^>]*\bid=["']tailwind-config["'])[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(themeLinkPattern, '<link rel="stylesheet" href="/styles/theme.css"><link rel="stylesheet" href="/styles/utilities.css">');
  if (localSource.includes('cdn.tailwindcss.com')) throw new Error('Runtime Tailwind CDN reference remains: ' + relativeFile);

  const publishedSource = localSource.replace(/<\/body\s*>/i, demoNotice + '<script src="' + browserScript + '" defer></script></body>');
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
