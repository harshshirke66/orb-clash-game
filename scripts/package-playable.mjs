import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const stageDir = path.join(rootDir, '.playable-staging');
const zipFile = path.join(rootDir, 'orb-clash-playable.zip');

console.log('--- 1. Building Production Bundle ---');
execSync('pnpm build', { cwd: rootDir, stdio: 'inherit' });

console.log('--- 2. Preparing Playable Submission Staging Directory ---');
if (fs.existsSync(stageDir)) {
  fs.rmSync(stageDir, { recursive: true, force: true });
}
fs.mkdirSync(stageDir, { recursive: true });

// Copy all dist files except test-harness.html
function copyDirRecursive(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'test-harness.html') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
copyDirRecursive(distDir, stageDir);

console.log('--- 3. Creating YouTube Playables ZIP Archive ---');
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

try {
  execSync(`tar -a -c -f "${zipFile}" -C "${stageDir}" .`, { cwd: rootDir });
} catch (err) {
  console.warn('Native tar command failed, attempting PowerShell fallback...');
  execSync(`powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${stageDir}', '${zipFile}')"`, { cwd: rootDir });
}

// Clean staging directory
fs.rmSync(stageDir, { recursive: true, force: true });

const stats = fs.statSync(zipFile);
console.log(`\nSUCCESS! Created: ${path.basename(zipFile)}`);
console.log(`Total Package Size: ${(stats.size / 1024).toFixed(1)} KB`);
console.log(`Ready for upload to YouTube Playables Partner Portal!\n`);

