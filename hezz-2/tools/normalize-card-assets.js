/*
 A small Node script to normalize card filenames in src/assets/cards/
 It renames names like "carte1Argent.png" -> "1_argent.png"
 Run: node tools/normalize-card-assets.js
*/

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'src', 'assets', 'cards');

const suitMap = {
  Argent: 'argent',
  argent: 'argent',
  Baton: 'baton',
  baton: 'baton',
  Cup: 'cup',
  cup: 'cup',
  Epee: 'epee',
  EpeeAccent: 'epee',
  epee: 'epee'
};

function normalizeName(name) {
  // Examples: carte1Argent.png, carte10Baton.png, carte1Cup.png
  const m = name.match(/carte(\d{1,2})([A-Za-zéèêÉÈÊ]+)/i);
  if (!m) return null;
  const value = m[1];
  let suit = m[2];
  // normalize accents and case
  suit = suit.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  suit = suit.replace(/argenti/i, 'argent');
  suit = suit.toLowerCase();
  suit = suitMap[suit] || suit;
  return `${value}_${suit}.png`;
}

if (!fs.existsSync(assetsDir)) {
  console.error('Assets directory not found:', assetsDir);
  process.exit(1);
}

const files = fs.readdirSync(assetsDir);
for (const f of files) {
  const from = path.join(assetsDir, f);
  if (!fs.statSync(from).isFile()) continue;
  const toName = normalizeName(f) || f.toLowerCase();
  const to = path.join(assetsDir, toName);
  if (from === to) continue;
  if (fs.existsSync(to)) {
    console.log('Skipping rename, target exists:', toName);
    continue;
  }
  console.log('Renaming', f, '->', toName);
  fs.renameSync(from, to);
}

console.log('Done.');
