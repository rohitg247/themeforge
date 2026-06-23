// One-off: merge unique PAGE css from each room's global.css into base global.css.
// - dedups identical top-level blocks
// - skips foundation blocks (:root / [data-theme] / @font-face / @tailwind / @import)
//   so the base theme tokens are never overridden.
const fs = require('fs');

const BASE = 'src/styles/global.css';
const ROOMS = [
  ['17pax',  '../Infosys/Hyderabad (Completed)/17 Pax Boardroom/src/styles/global.css'],
  ['mchall', '../Infosys/Hyderabad (Completed)/MC Hall/src/styles/global.css'],
  ['21pac',  '../Infosys/Indore (Under Development)/21 Pac Boardroom/src/styles/global.css'],
  ['mpr',    '../Infosys/Indore (Under Development)/MPR/src/styles/global.css'],
  ['soc',    '../Infosys/Pune (Completed)/SOC/src/styles/global.css'],
  ['befree-20pax',     '../BeFree/Gandhinagar (Under Development)/20 Pax Boardroom/src/styles/global.css'],
  ['befree-cafeteria', '../BeFree/Gandhinagar (Under Development)/Cafeteria/src/styles/global.css'],
];

const strip = (s) => s.replace(/^﻿/, '');
const norm = (b) => b.replace(/\s+/g, ' ').trim();

function splitBlocks(css) {
  const out = [];
  let i = 0, n = css.length;
  while (i < n) {
    while (i < n && /\s/.test(css[i])) i++;
    if (i >= n) break;
    const start = i;
    if (css[i] === '/' && css[i + 1] === '*') {
      let end = css.indexOf('*/', i + 2);
      end = end === -1 ? n : end + 2;
      out.push(css.slice(start, end)); i = end; continue;
    }
    let j = i;
    while (j < n && css[j] !== '{' && css[j] !== ';') j++;
    if (j < n && css[j] === ';') { out.push(css.slice(start, j + 1)); i = j + 1; continue; }
    if (j < n && css[j] === '{') {
      let depth = 0, k = j;
      for (; k < n; k++) { if (css[k] === '{') depth++; else if (css[k] === '}') { depth--; if (depth === 0) { k++; break; } } }
      out.push(css.slice(start, k)); i = k; continue;
    }
    out.push(css.slice(start, n)); break;
  }
  return out;
}

const isFoundation = (k) =>
  /^:root\b/.test(k) || /^\[data-theme/.test(k) || /^@font-face/.test(k) ||
  /^@tailwind/.test(k) || /^@import/.test(k);

let base = strip(fs.readFileSync(BASE, 'utf8'));
const seen = new Set(splitBlocks(base).map(norm));
let appended = '';
const counts = {};

for (const [name, path] of ROOMS) {
  const css = strip(fs.readFileSync(path, 'utf8'));
  const adds = [];
  for (const b of splitBlocks(css)) {
    const k = norm(b);
    if (!k || k.startsWith('/*')) continue;       // skip empties & comments
    if (isFoundation(k)) continue;                 // never override theme/fonts
    if (seen.has(k)) continue;                      // dedup identical blocks
    seen.add(k);
    adds.push(b);
  }
  counts[name] = adds.length;
  if (adds.length) {
    appended += `\n\n/* ===== PAGE STYLES ported from ${name} ===== */\n` + adds.join('\n\n') + '\n';
  }
}

fs.writeFileSync(BASE, base + appended);
console.log('unique page-css blocks appended per room:', counts);
