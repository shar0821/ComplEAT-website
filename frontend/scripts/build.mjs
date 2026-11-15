import { copyFile, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesRoot = path.join(frontendRoot, 'src', 'pages');
const stylesRoot = path.join(frontendRoot, 'src', 'styles');
const assetsRoot = path.join(frontendRoot, 'src', 'assets');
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
const sourceHtmlFiles = await findHtmlFiles(pagesRoot);
const manifest = [];

for (const sourceFile of sourceHtmlFiles) {
  const relativeFile = path.relative(pagesRoot, sourceFile);
  const outputFile = path.join(distRoot, relativeFile);
  await mkdir(path.dirname(outputFile), { recursive: true });
  await copyFile(sourceFile, outputFile);

  const source = await readFile(outputFile, 'utf8');
  if (!source.toLowerCase().includes('<html')) {
    throw new Error(`Invalid HTML entry point: ${path.relative(frontendRoot, sourceFile)}`);
  }

  manifest.push({
    file: relativeFile.replaceAll(path.sep, '/'),
    bytes: Buffer.byteLength(source)
  });
}

await writeFile(
  path.join(distRoot, 'build-manifest.json'),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), pages: manifest }, null, 2)}\n`
);

console.log(`Built ${manifest.length} HTML page(s) into ${path.relative(process.cwd(), distRoot)}`);
