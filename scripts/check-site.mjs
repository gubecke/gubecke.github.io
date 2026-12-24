#!/usr/bin/env node
// Vérifie le site : liens locaux, fichiers du cache hors ligne, syntaxe JS et poids des pages.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

const htmlFiles = fs.readdirSync(root).filter(name => name.endsWith('.html')).sort();
const jsFiles = fs.readdirSync(root).filter(name => name.endsWith('.js')).sort();

// 1. Liens et ressources locaux dans les pages HTML.
let linkCount = 0;
for (const file of htmlFiles) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  const regex = /(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('mailto:') || raw.startsWith('#') || raw.startsWith('data:') || raw.startsWith('javascript:')) continue;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    linkCount++;
    if (!exists(clean)) errors.push(`${file} : lien ou fichier introuvable « ${raw} »`);
  }
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(content)) {
    errors.push(`${file} : script sans fichier externe (les scripts inline sont interdits)`);
  }
}

// 2. Fichiers du cache du service worker.
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const assetsMatch = sw.match(/const ASSETS = \[([\s\S]*?)\];/);
if (!assetsMatch) {
  errors.push('sw.js : liste ASSETS introuvable');
} else {
  const assets = [...assetsMatch[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  const uniqueAssets = new Set(assets);
  if (uniqueAssets.size !== assets.length) errors.push('sw.js : fichier en double dans ASSETS');
  for (const asset of assets) {
    if (!exists(asset)) errors.push(`sw.js : fichier du cache introuvable « ${asset} »`);
  }
  for (const page of htmlFiles) {
    if (!uniqueAssets.has(page)) errors.push(`sw.js : page absente du cache hors ligne « ${page} »`);
  }
  for (const js of jsFiles) {
    if (js === 'sw.js') continue;
    if (!uniqueAssets.has(js)) errors.push(`sw.js : script absent du cache hors ligne « ${js} »`);
  }
  const cacheVersion = sw.match(/gbg-cache-v(\d+)/);
  if (!cacheVersion || cacheVersion[1] !== '7') warnings.push(`sw.js : version de cache inattendue (${cacheVersion ? cacheVersion[0] : 'absente'})`);
}

// 3. Syntaxe des scripts.
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
  if (result.status !== 0) {
    errors.push(`${file} : erreur de syntaxe\n${(result.stderr || '').trim()}`);
  }
}

// 4. alert / confirm / prompt interdits.
for (const file of jsFiles) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  if (/(?<![.\w])(?:alert|confirm|prompt)\s*\(/.test(content)) {
    errors.push(`${file} : utilise alert(), confirm() ou prompt()`);
  }
}

// 5. Poids des fichiers.
const weightEntries = [];
for (const file of fs.readdirSync(root)) {
  const full = path.join(root, file);
  const stat = fs.statSync(full);
  if (!stat.isFile()) continue;
  weightEntries.push({ file, size: stat.size });
}
weightEntries.sort((a, b) => b.size - a.size);
const totalSize = weightEntries.reduce((sum, entry) => sum + entry.size, 0);
for (const entry of weightEntries) {
  if (entry.size > 150 * 1024) warnings.push(`${entry.file} : fichier lourd (${Math.round(entry.size / 1024)} Ko)`);
}

// Rapport.
console.log(`Pages HTML : ${htmlFiles.length}`);
console.log(`Scripts JS : ${jsFiles.length}`);
console.log(`Liens locaux vérifiés : ${linkCount}`);
console.log(`Poids total des fichiers : ${Math.round(totalSize / 1024)} Ko`);
console.log('Fichiers les plus lourds :');
for (const entry of weightEntries.slice(0, 5)) {
  console.log(`  - ${entry.file} : ${Math.round(entry.size / 1024)} Ko`);
}
if (warnings.length) {
  console.log('\nAvertissements :');
  for (const warning of warnings) console.log('  ! ' + warning);
}
if (errors.length) {
  console.error('\nErreurs :');
  for (const error of errors) console.error('  ✗ ' + error);
  console.error(`\nÉchec : ${errors.length} erreur(s).`);
  process.exit(1);
}
console.log('\nTout est bon : aucun problème détecté.');
