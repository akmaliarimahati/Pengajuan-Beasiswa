import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

fs.copyFileSync(path.join(rootDir, 'index.html'), path.join(distDir, 'index.html'));
fs.cpSync(path.join(rootDir, 'src', 'main'), path.join(distDir, 'src', 'main'), { recursive: true });
fs.cpSync(path.join(rootDir, 'configs'), path.join(distDir, 'configs'), { recursive: true });

const buildInfo = {
  app: 'sistem-pengajuan-beasiswa',
  builtAt: new Date().toISOString(),
  nodeVersion: process.version,
};
fs.writeFileSync(path.join(distDir, 'build-info.json'), JSON.stringify(buildInfo, null, 2));
console.log('Build web statis berhasil dibuat di folder dist/');