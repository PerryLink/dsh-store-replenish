import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const README_FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
];

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)';

const REQUIRED_INSTALL_COMMANDS = ['dsh plugin add dsh-store-replenish'];
const REQUIRED_CONFIG_KEYS = ['DSH_STORE_REPLENISH_HOME'];

function countH2(content) {
  let inFence = false;
  let count = 0;
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trimStart();
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^##\s+/.test(line)) {
      count += 1;
    }
  }
  return count;
}

const errors = [];
let baseH2 = null;

for (const file of README_FILES) {
  const fullPath = path.join(root, file);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing README file: ${file}`);
    continue;
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  const h2Count = countH2(content);
  if (baseH2 === null) {
    baseH2 = h2Count;
  } else if (h2Count !== baseH2) {
    errors.push(`${file}: expected ${baseH2} H2 sections (matching README.md), found ${h2Count}`);
  }

  if (!content.includes(CANONICAL_SWITCHER)) {
    errors.push(`${file}: missing canonical 11-language switcher`);
  }

  for (const cmd of REQUIRED_INSTALL_COMMANDS) {
    if (!content.includes(cmd)) {
      errors.push(`${file}: missing install command "${cmd}"`);
    }
  }

  for (const key of REQUIRED_CONFIG_KEYS) {
    if (!content.includes(key)) {
      errors.push(`${file}: missing config key "${key}"`);
    }
  }
}

if (errors.length > 0) {
  console.error('README sync check failed:\n- ' + errors.join('\n- '));
  process.exit(1);
}

console.log(
  `README sync OK across ${README_FILES.length} files (${baseH2} sections, canonical 11-language switcher, ${REQUIRED_INSTALL_COMMANDS.length} install command, ${REQUIRED_CONFIG_KEYS.length} config key).`,
);
