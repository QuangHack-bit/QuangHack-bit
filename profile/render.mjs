import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const FONT_400_PATH = path.join(
  ROOT_DIR,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'
);
const FONT_700_PATH = path.join(
  ROOT_DIR,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'
);

// 5x7 uppercase pixel font
const PIXEL_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '.': ['000', '000', '000', '000', '000', '010', '010'],
  '-': ['000', '000', '000', '111', '000', '000', '000'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
};

const CUSTOM_ICONS = {
  java:
    '<path d="M5 10.5H15.5V14C15.5 16.5 13.5 18.5 11 18.5H9.5C7 18.5 5 16.5 5 14V10.5Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M15.5 11.5H17.5C18.9 11.5 19.8 12.4 19.8 13.7C19.8 15 18.9 16 17.5 16H15.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M4 21H17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M8.5 7.5C8.5 6.2 9.8 5.8 9.8 4.5C9.8 3.6 9.1 3 8.5 2.5M12.5 7.5C12.5 6.2 13.8 5.8 13.8 4.5C13.8 3.6 13.1 3 12.5 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  linkedin:
    '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5V16.5M8 7.5V7.6M11.5 16.5V10.5M11.5 13C11.5 11.2 12.8 10.5 14.2 10.5C15.6 10.5 16.5 11.4 16.5 13.1V16.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  email:
    '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 6.5L12 13L20.5 6.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  globe:
    '<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M2.8 12H21.2M12 2.8C14.7 5.4 16 8.6 16 12C16 15.4 14.7 18.6 12 21.2C9.3 18.6 8 15.4 8 12C8 8.6 9.3 5.4 12 2.8Z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  repo:
    '<path d="M4.5 3.5H17.5C18.6 3.5 19.5 4.4 19.5 5.5V18.5C19.5 19.6 18.6 20.5 17.5 20.5H6.5C5.4 20.5 4.5 19.6 4.5 18.5V3.5Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M4.5 16.5H19.5M9 7.5H15M9 11.5H13.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  fallback:
    '<rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M9 9L15 15M15 9L9 15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
};

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shortHash(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 7);
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = '';
  let truncated = false;
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (lines.length === maxLines - 1) {
        truncated = true;
        break;
      }
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (truncated && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] =
      last.length > maxChars - 3 ? `${last.slice(0, maxChars - 3)}...` : `${last}...`;
  }
  return lines;
}

function truncate(str, max) {
  return str.length > max ? `${str.slice(0, max - 3)}...` : str;
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function formatDateShort(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[(m || 1) - 1]} ${d}, ${y}`;
}

function formatMonthYear(iso) {
  if (!iso) return '';
  const [y, m] = iso.slice(0, 10).split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[(m || 1) - 1]} ${y}`;
}

function getSimpleIconMarkup(iconSlug, color) {
  if (!iconSlug) {
    return CUSTOM_ICONS.fallback.replaceAll('currentColor', color);
  }
  const normalized = iconSlug.toLowerCase();
  const key = 'si' + normalized.charAt(0).toUpperCase() + normalized.slice(1);
  const icon = simpleIcons[key];
  if (icon?.path) {
    return `<path d="${icon.path}" fill="${color}"/>`;
  }
  if (CUSTOM_ICONS[normalized]) {
    return CUSTOM_ICONS[normalized].replaceAll('currentColor', color);
  }
  return CUSTOM_ICONS.fallback.replaceAll('currentColor', color);
}

function buildSampleData(username) {
  const rand = mulberry32(42026);
  const weeks = [];
  const start = new Date('2025-12-21T00:00:00Z');
  const days = [];
  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const idx = w * 7 + d;
      const dt = new Date(start.getTime() + idx * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      const inBest = idx >= 260 && idx <= 278;
      const inCur = idx >= 358 && idx <= 368;
      let count = 0;
      if (inBest) {
        count = 4 + Math.floor(rand() * 8);
      } else if (inCur) {
        count = 2 + Math.floor(rand() * 5);
      } else {
        const r = rand();
        if (r > 0.62) count = 1 + Math.floor(rand() * 9);
      }
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
      const entry = { date: iso, count, level };
      week.push(entry);
      days.push(entry);
    }
    weeks.push(week);
  }

  const longestDates = days.slice(260, 279).map((x) => x.date);
  return {
    isSample: true,
    username,
    stats: {
      commits: 318,
      prs: 14,
      issues: 9,
      stars: 42,
      repos: 24,
      followers: 18,
    },
    repoMeta: {},
    languages: [
      { name: 'Python', size: 350000 },
      { name: 'CMake', size: 220000 },
      { name: 'C++', size: 150000 },
      { name: 'C', size: 120000 },
      { name: 'Shell', size: 90000 },
      { name: 'JavaScript', size: 70000 },
    ],
    calendar: {
      totalContributions: days.reduce((s, x) => s + x.count, 0),
      startDate: days[0].date,
      endDate: days[days.length - 1].date,
      weeks,
      streaks: {
        current: { count: 11, start: days[358].date, end: days[368].date },
        longest: { count: 19, start: days[260].date, end: days[278].date, dates: longestDates },
      },
    },
  };
}

async function buildAvatarMosaic(config) {
  const avatarCfg = config.avatar || {};
  const avatarPath = path.resolve(ROOT_DIR, avatarCfg.file || 'profile/avatar.jpg');
  const meta = await sharp(avatarPath).metadata();
  const crop = avatarCfg.crop || { left: 0.1, top: 0.1, width: 0.8, height: 0.8 };

  const extractLeft = Math.max(0, Math.round(meta.width * crop.left));
  const extractTop = Math.max(0, Math.round(meta.height * crop.top));
  const extractWidth = Math.min(meta.width - extractLeft, Math.round(meta.width * crop.width));
  const extractHeight = Math.min(meta.height - extractTop, Math.round(meta.height * crop.height));

  const N = 40;
  const raw = await sharp(avatarPath)
    .extract({ left: extractLeft, top: extractTop, width: extractWidth, height: extractHeight })
    .resize(N, N, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer();

  const px = (i) => [raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]];
  const luma = (rgb) => 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
  const sat = (rgb) => Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  const isBg = new Uint8Array(N * N);
  const bgThreshold = avatarCfg.bgThreshold ?? 44;

  const cornerIds = [0, N - 1, (N - 1) * N, N * N - 1];
  const darkCorners = cornerIds.filter((i) => luma(px(i)) < 22).length;
  let circularRemoved = 0;

  if (avatarCfg.removeCircularBorder !== false && darkCorners >= 3) {
    const queue = [];
    for (let x = 0; x < N; x++) {
      for (const idx of [x, (N - 1) * N + x]) {
        if (luma(px(idx)) < 26 && !isBg[idx]) {
          isBg[idx] = 1;
          queue.push(idx);
        }
      }
    }
    for (let y = 0; y < N; y++) {
      for (const idx of [y * N, y * N + (N - 1)]) {
        if (luma(px(idx)) < 26 && !isBg[idx]) {
          isBg[idx] = 1;
          queue.push(idx);
        }
      }
    }
    while (queue.length) {
      const cur = queue.shift();
      circularRemoved += 1;
      const x = cur % N;
      const y = Math.floor(cur / N);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
        const ni = ny * N + nx;
        if (!isBg[ni] && luma(px(ni)) < 28) {
          isBg[ni] = 1;
          queue.push(ni);
        }
      }
    }
    const rim = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (isBg[i]) continue;
        const nearBlack =
          (x > 0 && isBg[i - 1]) ||
          (x < N - 1 && isBg[i + 1]) ||
          (y > 0 && isBg[i - N]) ||
          (y < N - 1 && isBg[i + N]);
        if (nearBlack && sat(px(i)) < 48) rim.push(i);
      }
    }
    for (const i of rim) isBg[i] = 1;
  }

  const borderCandidates = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (isBg[i]) continue;
      const touchesEdge =
        x === 0 ||
        x === N - 1 ||
        y === 0 ||
        y === N - 1 ||
        (circularRemoved > 30 &&
          ((x > 0 && isBg[i - 1]) ||
            (x < N - 1 && isBg[i + 1]) ||
            (y > 0 && isBg[i - N]) ||
            (y < N - 1 && isBg[i + N])));
      if (touchesEdge) {
        const rgb = px(i);
        if (luma(rgb) > 150 && sat(rgb) < 62) {
          borderCandidates.push({ idx: i, rgb });
        }
      }
    }
  }

  if (borderCandidates.length >= 6) {
    const avgBg = [0, 0, 0];
    for (const c of borderCandidates) {
      avgBg[0] += c.rgb[0];
      avgBg[1] += c.rgb[1];
      avgBg[2] += c.rgb[2];
    }
    avgBg[0] /= borderCandidates.length;
    avgBg[1] /= borderCandidates.length;
    avgBg[2] /= borderCandidates.length;

    const q = [];
    for (const c of borderCandidates) {
      if (dist(c.rgb, avgBg) < bgThreshold + 18 && !isBg[c.idx]) {
        isBg[c.idx] = 1;
        q.push(c.idx);
      }
    }
    while (q.length) {
      const cur = q.shift();
      const x = cur % N;
      const y = Math.floor(cur / N);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
        const ni = ny * N + nx;
        if (isBg[ni]) continue;
        const rgb = px(ni);
        const similarToBg = dist(rgb, avgBg) < bgThreshold && sat(rgb) < 64;
        const tileGrout = luma(rgb) > 115 && sat(rgb) < 42 && rgb[2] >= rgb[0] - 8 && dist(rgb, avgBg) < bgThreshold + 26;
        if (similarToBg || tileGrout) {
          isBg[ni] = 1;
          q.push(ni);
        }
      }
    }
  }

  if (circularRemoved > 30) {
    for (let pass = 0; pass < 2; pass++) {
      const drop = [];
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const i = y * N + x;
          if (isBg[i]) continue;
          let bgN = 0;
          if (x === 0 || isBg[i - 1]) bgN++;
          if (x === N - 1 || isBg[i + 1]) bgN++;
          if (y === 0 || isBg[i - N]) bgN++;
          if (y === N - 1 || isBg[i + N]) bgN++;
          if (bgN >= 3 && sat(px(i)) < 55) drop.push(i);
        }
      }
      for (const i of drop) isBg[i] = 1;
    }
  }

  const fgLumas = [];
  for (let i = 0; i < N * N; i++) {
    if (!isBg[i]) fgLumas.push(luma(px(i)));
  }
  fgLumas.sort((a, b) => a - b);
  const pLow = fgLumas[Math.floor(fgLumas.length * 0.04)] ?? 10;
  const pHigh = fgLumas[Math.floor(fgLumas.length * 0.96)] ?? 245;
  const span = Math.max(1, pHigh - pLow);

  const darkGrid = new Uint8Array(N * N);
  const lightGrid = new Uint8Array(N * N);

  for (let i = 0; i < N * N; i++) {
    if (isBg[i]) {
      darkGrid[i] = 0;
      lightGrid[i] = 0;
      continue;
    }
    const norm = Math.max(0, Math.min(1, (luma(px(i)) - pLow) / span));
    darkGrid[i] = 1 + Math.min(6, Math.floor(norm * 7));
    lightGrid[i] = 1 + Math.min(6, Math.floor((1 - norm) * 7));
  }

  return { size: N, dark: darkGrid, light: lightGrid };
}

async function createFontSubsetter() {
  const buf400 = await fs.readFile(FONT_400_PATH);
  const buf700 = await fs.readFile(FONT_700_PATH);

  return async function embedFontCss(regularText, boldText = '') {
    const regChars = Array.from(new Set((regularText + ' ').split(''))).join('');
    const boldChars = Array.from(new Set((boldText + ' ').split(''))).join('');
    const parts = [];

    if (regChars.trim().length > 0) {
      const sub400 = await subsetFont(buf400, regChars, { targetFormat: 'woff2' });
      parts.push(
        `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;src:url('data:font/woff2;base64,${sub400.toString('base64')}') format('woff2');}`
      );
    }
    if (boldChars.trim().length > 0) {
      const sub700 = await subsetFont(buf700, boldChars, { targetFormat: 'woff2' });
      parts.push(
        `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;src:url('data:font/woff2;base64,${sub700.toString('base64')}') format('woff2');}`
      );
    }
    return parts.join('\n');
  };
}

function cardChrome(w, h, pal) {
  return `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="16" fill="${pal.card}" stroke="${pal.border}" stroke-width="1.2"/>`;
}

function sampleBadge(w, pal, isSample) {
  if (!isSample) return '';
  const bx = w - 124;
  return `<g>
    <rect x="${bx}" y="20" width="96" height="26" rx="6" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1"/>
    <text x="${bx + 48}" y="37" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="11.5" fill="${pal.secondary}">Sample data</text>
  </g>`;
}

function terminalTitle(x, y, cmd, pal) {
  return `<text x="${x}" y="${y}" font-family="'JetBrains Mono',monospace" font-size="17" font-weight="700"><tspan fill="${pal.accent || pal.squares[3]}">$</tspan><tspan fill="${pal.text}"> ${esc(cmd)}</tspan></text>`;
}

// 1. HEADER CARD (1280x448) — Portrait Mosaic + Pixel Name + Role + Location + Recruiter Status Pill
async function renderHeader(config, mode, mosaic, embedFontCss) {
  const W = 1280;
  const H = 448;
  const pal = config.colors[mode];
  const gridLevels = mode === 'dark' ? mosaic.dark : mosaic.light;
  const N = mosaic.size;

  const mX0 = 38;
  const mY0 = 48;
  const mPitch = 8.8;
  const mSize = 7.2;
  const portraitRects = [];

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const lvl = gridLevels[r * N + c];
      const x = (mX0 + c * mPitch).toFixed(1);
      const y = (mY0 + r * mPitch).toFixed(1);
      const fill = pal.portrait[lvl];
      if (lvl === 0) {
        portraitRects.push(
          `<rect x="${x}" y="${y}" width="${mSize}" height="${mSize}" rx="1.6" fill="${fill}"/>`
        );
      } else {
        const delay = (((r + c) / (2 * N)) * 1.45).toFixed(2);
        portraitRects.push(
          `<rect class="px" x="${x}" y="${y}" width="${mSize}" height="${mSize}" rx="1.6" fill="${fill}" style="animation-delay:${delay}s"/>`
        );
      }
    }
  }

  const nameUpper = (config.headerName || config.username).toUpperCase().slice(0, 8);
  const glyphs = nameUpper.split('').map((ch) => PIXEL_FONT[ch] || PIXEL_FONT[' ']);
  const glyphCols = [];
  glyphs.forEach((g, gi) => {
    const w = g[0].length;
    for (let c = 0; c < w; c++) {
      const colBits = [];
      for (let r = 0; r < 7; r++) colBits.push(g[r][c] === '1');
      glyphCols.push(colBits);
    }
    if (gi < glyphs.length - 1) {
      glyphCols.push([false, false, false, false, false, false, false]);
    }
  });

  const padX = 3;
  const padY = 2;
  const totalCols = glyphCols.length + padX * 2;
  const totalRows = 7 + padY * 2;
  const rightLeft = 434;
  const rightWidth = W - rightLeft - 36;
  const nPitch = Math.min(15.0, Math.floor((rightWidth / totalCols) * 10) / 10);
  const nSize = +(nPitch - 2.6).toFixed(1);
  const nGridW = totalCols * nPitch - 2.6;
  const nX0 = rightLeft + (rightWidth - nGridW) / 2;
  const nY0 = 52;

  const rand = mulberry32(90210);
  const nameRects = [];
  const letterFill = mode === 'dark' ? pal.squares[4] : pal.squares[3];
  const sweepFill = pal.sweep || (mode === 'dark' ? '#E0F2FE' : '#60A5FA');

  for (let r = 0; r < totalRows; r++) {
    for (let c = 0; c < totalCols; c++) {
      const x = (nX0 + c * nPitch).toFixed(1);
      const y = (nY0 + r * nPitch).toFixed(1);
      const gc = c - padX;
      const gr = r - padY;
      const isLetter = gc >= 0 && gc < glyphCols.length && gr >= 0 && gr < 7 && glyphCols[gc][gr];

      const rv = rand();
      const initLevel = rv < 0.44 ? 0 : rv < 0.68 ? 1 : rv < 0.84 ? 2 : rv < 0.94 ? 3 : 4;

      if (isLetter) {
        const delay = (0.25 + (c / totalCols) * 1.35).toFixed(2);
        nameRects.push(
          `<rect class="nm" x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="2.4" fill="${letterFill}" style="animation-delay:${delay}s"/>`
        );
      } else if (initLevel > 0) {
        const delay = ((c / totalCols) * 0.55).toFixed(2);
        nameRects.push(
          `<rect class="bg${initLevel}" x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="2.4" fill="${pal.squares[0]}" style="animation-delay:${delay}s"/>`
        );
      } else {
        nameRects.push(
          `<rect x="${x}" y="${y}" width="${nSize}" height="${nSize}" rx="2.4" fill="${pal.squares[0]}"/>`
        );
      }
    }
  }

  const centerX = rightLeft + rightWidth / 2;
  const roleLines = wrapText(config.role, 36, 2);
  const roleBaseY = roleLines.length === 1 ? 268 : 258;
  const roleSvg = roleLines
    .map(
      (line, idx) =>
        `<text class="meta" x="${centerX}" y="${roleBaseY + idx * 30}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="20" font-weight="700" fill="${pal.text}">${esc(line)}</text>`
    )
    .join('\n  ');

  const locY = roleBaseY + roleLines.length * 30 + 18;
  const locText = config.location || '';
  const pinX = centerX - (locText.length * 9.8) / 2 - 14;

  const statusText = config.status || '';
  const pillW = Math.min(754, Math.max(420, Math.round(statusText.length * 8.15 + 58)));
  const pillX = centerX - pillW / 2;
  const pillY = 362;
  const teal = pal.teal || pal.squares[3];
  const statusSvg = statusText
    ? `<g class="meta">
    <rect x="${pillX.toFixed(1)}" y="${pillY}" width="${pillW}" height="38" rx="10" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1.2"/>
    <circle class="pulse" cx="${(pillX + 22).toFixed(1)}" cy="${pillY + 19}" r="4.5" fill="${teal}"/>
    <text x="${(pillX + 38).toFixed(1)}" y="${pillY + 24}" font-family="'JetBrains Mono',monospace" font-size="13.5" font-weight="400" fill="${pal.text}">${esc(statusText)}</text>
  </g>`
    : '';

  const fontCss = await embedFontCss(locText + statusText, roleLines.join(' '));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(config.headerName)} - ${esc(config.role)}">
  <style>
    ${fontCss}
    .px { transform-box: fill-box; transform-origin: center; animation: px-pop 12s cubic-bezier(.22,1,.36,1) infinite both; }
    .nm { transform-box: fill-box; transform-origin: center; animation: nm-reveal 12s ease-in-out infinite both; }
    .bg1 { animation: bg-fade-1 12s ease-in-out infinite both; }
    .bg2 { animation: bg-fade-2 12s ease-in-out infinite both; }
    .bg3 { animation: bg-fade-3 12s ease-in-out infinite both; }
    .bg4 { animation: bg-fade-4 12s ease-in-out infinite both; }
    .meta { animation: meta-in 12s ease-out infinite both; }
    .pulse { transform-box: fill-box; transform-origin: center; animation: dot-pulse 2.4s ease-in-out infinite; }
    @keyframes px-pop {
      0% { opacity: 0; transform: scale(0.35); }
      5% { opacity: 1; transform: scale(1); }
      82% { opacity: 1; transform: scale(1); }
      88% { opacity: 0; transform: scale(0.35); }
      100% { opacity: 0; transform: scale(0.35); }
    }
    @keyframes nm-reveal {
      0% { fill: ${pal.squares[1]}; opacity: 0.55; transform: scale(0.92); }
      5% { fill: ${letterFill}; opacity: 1; transform: scale(1.06); }
      11% { fill: ${sweepFill}; opacity: 1; transform: scale(1.08); }
      17% { fill: ${letterFill}; opacity: 1; transform: scale(1); }
      82% { fill: ${letterFill}; opacity: 1; transform: scale(1); }
      88% { fill: ${pal.squares[1]}; opacity: 0.45; transform: scale(0.92); }
      100% { fill: ${pal.squares[1]}; opacity: 0.55; transform: scale(0.92); }
    }
    @keyframes bg-fade-1 { 0%, 6% { fill: ${pal.squares[1]}; } 15%, 84% { fill: ${pal.squares[0]}; } 92%, 100% { fill: ${pal.squares[1]}; } }
    @keyframes bg-fade-2 { 0%, 6% { fill: ${pal.squares[2]}; } 15%, 84% { fill: ${pal.squares[0]}; } 92%, 100% { fill: ${pal.squares[2]}; } }
    @keyframes bg-fade-3 { 0%, 6% { fill: ${pal.squares[3]}; } 15%, 84% { fill: ${pal.squares[0]}; } 92%, 100% { fill: ${pal.squares[3]}; } }
    @keyframes bg-fade-4 { 0%, 6% { fill: ${pal.squares[4]}; } 15%, 84% { fill: ${pal.squares[0]}; } 92%, 100% { fill: ${pal.squares[4]}; } }
    @keyframes meta-in {
      0%, 8% { opacity: 0; transform: translateY(6px); }
      15%, 83% { opacity: 1; transform: translateY(0); }
      90%, 100% { opacity: 0; transform: translateY(6px); }
    }
    @keyframes dot-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.78); }
    }
    @media (prefers-reduced-motion: reduce) {
      .px, .nm, .bg1, .bg2, .bg3, .bg4, .meta, .pulse { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  <g>${portraitRects.join('\n    ')}</g>
  <g>${nameRects.join('\n    ')}</g>
  ${roleSvg}
  <g class="meta">
    <circle cx="${pinX.toFixed(1)}" cy="${locY - 5}" r="4.2" fill="${pal.accent || pal.squares[3]}"/>
    <text x="${centerX + 4}" y="${locY}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="15.5" font-weight="400" fill="${pal.secondary}">${esc(locText)}</text>
  </g>
  ${statusSvg}
</svg>`;
}

// 1B. HIGHLIGHTS CARD (1280x208) — Recruiter 3-second Credibility Strip
async function renderHighlights(config, mode, embedFontCss) {
  const W = 1280;
  const H = 208;
  const pal = config.colors[mode];
  const items = (config.highlights || []).slice(0, 4);
  const gap = 16;
  const padX = 34;
  const cardW = (W - padX * 2 - gap * (items.length - 1)) / Math.max(1, items.length);
  const cardY = 64;
  const cardH = 118;
  const teal = pal.teal || pal.squares[3];
  const accent = pal.accent || pal.squares[3];

  const regularBag = ['CREDENTIALS & FOCUS'];
  const boldBag = ['$ cat highlights.log'];
  const tiles = items.map((item, idx) => {
    const x = +(padX + idx * (cardW + gap)).toFixed(1);
    const delay = (0.12 + idx * 0.14).toFixed(2);
    const barColor = idx === 0 || idx === 3 ? teal : accent;
    boldBag.push(item.kicker, item.title);
    regularBag.push(item.detail, item.meta);

    return `<g class="hi" style="animation-delay:${delay}s">
      <rect x="${x}" y="${cardY}" width="${cardW.toFixed(1)}" height="${cardH}" rx="12" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1"/>
      <rect x="${(x + 18).toFixed(1)}" y="${cardY + 14}" width="36" height="3.5" rx="1.8" fill="${barColor}"/>
      <text x="${(x + 18).toFixed(1)}" y="${cardY + 35}" font-family="'JetBrains Mono',monospace" font-size="11.5" font-weight="700" fill="${barColor}">${esc(item.kicker)}</text>
      <text x="${(x + 18).toFixed(1)}" y="${cardY + 61}" font-family="'JetBrains Mono',monospace" font-size="17" font-weight="700" fill="${pal.text}">${esc(truncate(item.title, 20))}</text>
      <text x="${(x + 18).toFixed(1)}" y="${cardY + 84}" font-family="'JetBrains Mono',monospace" font-size="12.5" fill="${pal.secondary}">${esc(truncate(item.detail, 31))}</text>
      <text x="${(x + 18).toFixed(1)}" y="${cardY + 104}" font-family="'JetBrains Mono',monospace" font-size="11.5" fill="${pal.muted || pal.secondary}">${esc(truncate(item.meta, 34))}</text>
    </g>`;
  });

  const fontCss = await embedFontCss(regularBag.join(''), boldBag.join(''));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Engineering highlights of ${esc(config.username)}">
  <style>
    ${fontCss}
    .hi { animation: hi-in 12s cubic-bezier(.22,1,.36,1) infinite both; }
    @keyframes hi-in {
      0% { opacity: 0; transform: translateY(10px); }
      6% { opacity: 1; transform: translateY(0); }
      83% { opacity: 1; transform: translateY(0); }
      89% { opacity: 0; transform: translateY(8px); }
      100% { opacity: 0; transform: translateY(10px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .hi { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 42, 'cat highlights.log', pal)}
  <text x="${W - 34}" y="41" text-anchor="end" font-family="'JetBrains Mono',monospace" font-size="12" fill="${pal.muted || pal.secondary}">CREDENTIALS &amp; FOCUS</text>
  ${tiles.join('\n  ')}
</svg>`;
}

// 2. ABOUT CARD (1280x264)
async function renderAbout(config, mode, embedFontCss) {
  const W = 1280;
  const rows = config.about || [];
  const rowStep = 44;
  const firstY = 96;
  const H = Math.max(244, firstY + rows.length * rowStep + 18);
  const pal = config.colors[mode];
  const teal = pal.teal || pal.squares[3];
  const accent = pal.accent || pal.squares[3];

  const lineX = 46;
  const lineY1 = firstY - 6;
  const lineY2 = firstY + Math.max(0, rows.length - 1) * rowStep - 6;
  const lineLen = Math.max(1, lineY2 - lineY1);

  const regularBag = [];
  const boldBag = ['$ git log --graph'];
  const rowEls = rows.map((item, idx) => {
    const y = firstY + idx * rowStep;
    const hash = shortHash(item.message);
    const delay = (0.2 + idx * 0.3).toFixed(2);
    const isHead = idx === 0;

    const colonIdx = item.message.indexOf(':');
    let msgMarkup;
    if (colonIdx > 0 && colonIdx <= 12) {
      const prefix = item.message.slice(0, colonIdx + 1);
      const rest = item.message.slice(colonIdx + 1);
      boldBag.push(prefix);
      regularBag.push(rest);
      msgMarkup = `<tspan font-weight="700" fill="${pal.text}">${esc(prefix)}</tspan><tspan fill="${pal.secondary}">${esc(rest)}</tspan>`;
    } else {
      regularBag.push(item.message);
      msgMarkup = `<tspan fill="${pal.text}">${esc(item.message)}</tspan>`;
    }

    regularBag.push(hash, item.date);
    if (isHead) boldBag.push('HEAD -> main');

    const msgX = isHead ? 286 : 154;
    const headSvg = isHead
      ? `<g>
          <rect x="148" y="${y - 17}" width="124" height="24" rx="6" fill="${pal.tile}" stroke="${teal}" stroke-width="1"/>
          <text x="210" y="${y - 1}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="13" font-weight="700" fill="${teal}">HEAD -&gt; main</text>
        </g>`
      : '';

    return `<g class="row" style="animation-delay:${delay}s">
      <rect x="${lineX - 5.5}" y="${y - 11.5}" width="11" height="11" rx="2.8" fill="${isHead ? teal : accent}"/>
      <text x="70" y="${y}" font-family="'JetBrains Mono',monospace" font-size="14.5" fill="${accent}">${esc(hash)}</text>
      ${headSvg}
      <text x="${msgX}" y="${y}" font-family="'JetBrains Mono',monospace" font-size="15.5">${msgMarkup}</text>
      <text x="${W - 34}" y="${y}" text-anchor="end" font-family="'JetBrains Mono',monospace" font-size="14.5" fill="${pal.muted || pal.secondary}">${esc(item.date)}</text>
    </g>`;
  });

  const fontCss = await embedFontCss(regularBag.join(''), boldBag.join(''));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="About ${esc(config.username)} git log">
  <style>
    ${fontCss}
    .branch { stroke-dasharray: ${lineLen}; stroke-dashoffset: 0; animation: draw-line 12s ease-out infinite both; }
    .row { animation: row-in 12s cubic-bezier(.22,1,.36,1) infinite both; }
    @keyframes draw-line {
      0% { stroke-dashoffset: ${lineLen}; opacity: 0.4; }
      14% { stroke-dashoffset: 0; opacity: 1; }
      83% { stroke-dashoffset: 0; opacity: 1; }
      90% { stroke-dashoffset: ${lineLen}; opacity: 0; }
      100% { stroke-dashoffset: ${lineLen}; opacity: 0; }
    }
    @keyframes row-in {
      0% { opacity: 0; transform: translateX(-8px); }
      6% { opacity: 1; transform: translateX(0); }
      82% { opacity: 1; transform: translateX(0); }
      88% { opacity: 0; transform: translateX(-6px); }
      100% { opacity: 0; transform: translateX(-8px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .branch, .row { animation: none !important; opacity: 1 !important; transform: none !important; stroke-dashoffset: 0 !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 44, 'git log --graph', pal)}
  <line class="branch" x1="${lineX}" y1="${lineY1}" x2="${lineX}" y2="${lineY2}" stroke="${pal.squares[2]}" stroke-width="2.5" stroke-linecap="round"/>
  ${rowEls.join('\n  ')}
</svg>`;
}

// 2B. ROBOTICS ARCHITECTURE PIPELINE CARD (1280x314)
async function renderArchitecture(config, mode, embedFontCss) {
  const W = 1280;
  const H = 314;
  const pal = config.colors[mode];
  const arch = config.architecture;
  const nodes = (arch?.nodes || []).slice(0, 6);
  const teal = pal.teal || pal.squares[3];
  const accent = pal.accent || pal.squares[3];

  const padX = 34;
  const gap = 30;
  const nodeW = (W - padX * 2 - gap * (nodes.length - 1)) / Math.max(1, nodes.length); // ~177px
  const nodeY = 96;
  const nodeH = 104;

  const regularBag = [arch.badge || 'LIVE SYSTEM STACK', arch.feedbackLabel || ''];
  const boldBag = [`$ ${arch.command}`, 'HIGH-LEVEL · ORANGE PI 5 (ROS 2 JAZZY)', 'BRIDGE', 'LOW-LEVEL · STM32F407 BARE-METAL C'];

  const nodeEls = [];
  const packetEls = [];
  const centers = [];

  nodes.forEach((n, i) => {
    const x = +(padX + i * (nodeW + gap)).toFixed(1);
    const cx = +(x + nodeW / 2).toFixed(1);
    centers.push(cx);
    const delay = (0.1 + i * 0.14).toFixed(2);
    const isBridge = i === 3;
    const isLow = i >= 4;
    const tagColor = isBridge ? teal : isLow ? pal.squares[4] : accent;
    const strokeColor = isBridge ? teal : pal.border;

    boldBag.push(n.layer, n.title);
    regularBag.push(n.sub);

    nodeEls.push(`<g class="nd" style="animation-delay:${delay}s">
      <rect x="${x}" y="${nodeY}" width="${nodeW.toFixed(1)}" height="${nodeH}" rx="11" fill="${pal.tile}" stroke="${strokeColor}" stroke-width="${isBridge ? '1.4' : '1'}"/>
      <rect x="${(x + 14).toFixed(1)}" y="${nodeY + 14}" width="8" height="8" rx="2" fill="${tagColor}"/>
      <text x="${(x + 28).toFixed(1)}" y="${nodeY + 22}" font-family="'JetBrains Mono',monospace" font-size="10.5" font-weight="700" fill="${tagColor}">${esc(n.layer)}</text>
      <text x="${cx}" y="${nodeY + 58}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="15.5" font-weight="700" fill="${pal.text}">${esc(n.title)}</text>
      <text x="${cx}" y="${nodeY + 84}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="12" fill="${pal.secondary}">${esc(n.sub)}</text>
    </g>`);

    // Forward animated packet squares between node i and i+1
    if (i < nodes.length - 1) {
      const gx = x + nodeW + 3;
      const midY = nodeY + nodeH / 2 - 3;
      for (let p = 0; p < 3; p++) {
        const px = +(gx + p * 8.2).toFixed(1);
        const pd = (0.4 + i * 0.28 + p * 0.09).toFixed(2);
        packetEls.push(
          `<rect class="pkt" x="${px}" y="${midY}" width="6" height="6" rx="1.5" fill="${pal.squares[4]}" style="animation-delay:${pd}s"/>`
        );
      }
    }
  });

  // Domain group brackets above nodes
  const highEnd = padX + 3 * nodeW + 2 * gap;
  const bridgeX = padX + 3 * (nodeW + gap);
  const lowX = padX + 4 * (nodeW + gap);
  const lowEnd = W - padX;

  // Closed-loop feedback path from node 5 (4x Omni Base) back to node 4 (STM32 PI) and node 1 (SLAM + EKF)
  const fbY = 238;
  const xStart = centers[5];
  const xPi = centers[4];
  const xEkf = centers[1];
  const fbSquares = [];
  const fbCount = 34;
  for (let i = 0; i < fbCount; i++) {
    const t = i / (fbCount - 1);
    const fx = +(xStart - t * (xStart - xEkf) - 3).toFixed(1);
    const fd = (1.6 + i * 0.045).toFixed(2);
    fbSquares.push(
      `<rect class="fbp" x="${fx}" y="${fbY - 3}" width="6" height="6" rx="1.5" fill="${teal}" style="animation-delay:${fd}s"/>`
    );
  }

  const fontCss = await embedFontCss(regularBag.join(''), boldBag.join(''));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="AMR_OMNI_2027 Robotics System Architecture Pipeline">
  <style>
    ${fontCss}
    .nd { animation: nd-in 13s cubic-bezier(.22,1,.36,1) infinite both; }
    .pkt { transform-box: fill-box; transform-origin: center; animation: pkt-flow 2.6s ease-in-out infinite; }
    .fbp { transform-box: fill-box; transform-origin: center; animation: fbp-flow 3.2s ease-in-out infinite; }
    @keyframes nd-in {
      0% { opacity: 0; transform: translateY(8px); }
      5% { opacity: 1; transform: translateY(0); }
      84% { opacity: 1; transform: translateY(0); }
      90% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 0; transform: translateY(8px); }
    }
    @keyframes pkt-flow {
      0%, 100% { opacity: 0.22; transform: scale(0.8); }
      40% { opacity: 1; transform: scale(1.15); }
      70% { opacity: 0.35; transform: scale(0.88); }
    }
    @keyframes fbp-flow {
      0%, 100% { opacity: 0.18; transform: scale(0.75); }
      35% { opacity: 0.95; transform: scale(1.1); }
      65% { opacity: 0.25; transform: scale(0.85); }
    }
    @media (prefers-reduced-motion: reduce) {
      .nd, .pkt, .fbp { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 42, arch.command, pal)}
  <g>
    <rect x="${W - 196}" y="22" width="162" height="26" rx="7" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1"/>
    <circle cx="${W - 179}" cy="35" r="4" fill="${teal}"/>
    <text x="${W - 167}" y="39" font-family="'JetBrains Mono',monospace" font-size="11.5" fill="${pal.secondary}">${esc(arch.badge)}</text>
  </g>
  <g font-family="'JetBrains Mono',monospace" font-size="11" font-weight="700">
    <text x="${((padX + highEnd) / 2).toFixed(1)}" y="78" text-anchor="middle" fill="${pal.muted || pal.secondary}">HIGH-LEVEL · ORANGE PI 5 (ROS 2 JAZZY)</text>
    <line x1="${padX}" y1="84" x2="${highEnd.toFixed(1)}" y2="84" stroke="${pal.border}" stroke-width="1"/>
    <text x="${(bridgeX + nodeW / 2).toFixed(1)}" y="78" text-anchor="middle" fill="${teal}">BRIDGE</text>
    <line x1="${bridgeX.toFixed(1)}" y1="84" x2="${(bridgeX + nodeW).toFixed(1)}" y2="84" stroke="${teal}" stroke-width="1" opacity="0.6"/>
    <text x="${((lowX + lowEnd) / 2).toFixed(1)}" y="78" text-anchor="middle" fill="${pal.muted || pal.secondary}">LOW-LEVEL · STM32F407 BARE-METAL C</text>
    <line x1="${lowX.toFixed(1)}" y1="84" x2="${lowEnd}" y2="84" stroke="${pal.border}" stroke-width="1"/>
  </g>
  ${nodeEls.join('\n  ')}
  <g>${packetEls.join('')}</g>
  <g fill="none" stroke="${teal}" stroke-width="1.5" opacity="0.55">
    <path d="M${xStart} ${nodeY + nodeH} V${fbY} H${xEkf} V${nodeY + nodeH + 5}"/>
    <path d="M${xPi} ${fbY} V${nodeY + nodeH + 5}"/>
  </g>
  <polygon points="${xEkf},${nodeY + nodeH + 1} ${xEkf - 5},${nodeY + nodeH + 9} ${xEkf + 5},${nodeY + nodeH + 9}" fill="${teal}"/>
  <polygon points="${xPi},${nodeY + nodeH + 1} ${xPi - 5},${nodeY + nodeH + 9} ${xPi + 5},${nodeY + nodeH + 9}" fill="${teal}"/>
  <g>${fbSquares.join('')}</g>
  <rect x="34" y="258" width="${W - 68}" height="34" rx="8" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1"/>
  <text x="${W / 2}" y="279" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="13" fill="${pal.secondary}">${esc(arch.feedbackLabel)}</text>
</svg>`;
}

// 3. STACK CARD (1280x334)
async function renderStack(config, mode, embedFontCss) {
  const W = 1280;
  const items = (config.stack || []).slice(0, 16);
  const cols = 8;
  const rows = Math.ceil(items.length / cols);
  const padX = 34;
  const gapX = 16;
  const gapY = 16;
  const tileW = (W - padX * 2 - gapX * (cols - 1)) / cols;
  const tileH = 108;
  const topY = 72;
  const H = topY + rows * tileH + Math.max(0, rows - 1) * gapY + 30;
  const pal = config.colors[mode];

  const iconColor = pal.text;
  const accentColor = pal.accent || pal.squares[3];

  const tiles = items.map((item, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const x = +(padX + c * (tileW + gapX)).toFixed(1);
    const y = +(topY + r * (tileH + gapY)).toFixed(1);
    const delay = (0.1 + idx * 0.075).toFixed(2);
    const iconSvg = getSimpleIconMarkup(item.icon, iconColor);
    const iconSize = 34;
    const ix = +(x + (tileW - iconSize) / 2).toFixed(1);
    const iy = +(y + 20).toFixed(1);

    return `<g class="tile" style="animation-delay:${delay}s">
      <rect x="${x}" y="${y}" width="${tileW.toFixed(1)}" height="${tileH}" rx="10" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1"/>
      <rect x="${(x + tileW - 14).toFixed(1)}" y="${(y + 8).toFixed(1)}" width="6" height="6" rx="1.5" fill="${accentColor}" opacity="0.8"/>
      <svg x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24">${iconSvg}</svg>
      <text x="${(x + tileW / 2).toFixed(1)}" y="${(y + 84).toFixed(1)}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="13.5" font-weight="400" fill="${pal.secondary}">${esc(item.name)}</text>
    </g>`;
  });

  const fontCss = await embedFontCss(items.map((i) => i.name).join(''), '$ ls stack/');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack of ${esc(config.username)}">
  <style>
    ${fontCss}
    .tile { transform-box: fill-box; transform-origin: center; animation: tile-flip 13s cubic-bezier(.22,1,.36,1) infinite both; }
    @keyframes tile-flip {
      0% { opacity: 0; transform: scaleX(0); }
      5% { opacity: 1; transform: scaleX(1); }
      82% { opacity: 1; transform: scaleX(1); }
      88% { opacity: 0; transform: scaleX(0); }
      100% { opacity: 0; transform: scaleX(0); }
    }
    @media (prefers-reduced-motion: reduce) {
      .tile { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 44, 'ls stack/', pal)}
  ${tiles.join('\n  ')}
</svg>`;
}

// 4. STATS CARD (630x364, half width)
async function renderStats(config, data, mode, embedFontCss) {
  const W = 630;
  const H = 364;
  const pal = config.colors[mode];
  const s = data.stats;

  const metrics = [
    { label: 'COMMITS', value: s.commits || 0 },
    { label: 'PRS', value: s.prs || 0 },
    { label: 'ISSUES', value: s.issues || 0 },
    { label: 'STARS', value: s.stars || 0 },
    { label: 'REPOS', value: s.repos || 0 },
  ];

  const maxRows = 10;
  const maxRef = Math.max(250, ...metrics.map((m) => m.value));
  const blockW = 14;
  const blockH = 14;
  const gap = 3;
  const towerCols = 3;
  const towerW = towerCols * blockW + (towerCols - 1) * gap;
  const baseY = 298;
  const colStep = (W - 84 - towerW) / (metrics.length - 1);

  const regularBag = ['Sample data'];
  const boldBag = ['$ git stats'];
  const towersSvg = [];

  // Subtle horizontal guide lines
  const guides = [0, 3, 6, 9]
    .map((r) => {
      const gy = baseY - r * (blockH + gap);
      return `<line x1="30" y1="${gy}" x2="${W - 30}" y2="${gy}" stroke="${pal.border}" stroke-width="1" stroke-dasharray="3 4" opacity="0.5"/>`;
    })
    .join('\n  ');

  metrics.forEach((m, mi) => {
    const x0 = +(42 + mi * colStep).toFixed(1);
    const valStr = formatNumber(m.value);
    regularBag.push(m.label);
    boldBag.push(valStr);

    const rows =
      m.value <= 0
        ? 0
        : Math.max(2, Math.min(maxRows, Math.round((Math.log10(m.value + 1) / Math.log10(maxRef + 1)) * maxRows)));

    if (rows === 0) {
      for (let c = 0; c < towerCols; c++) {
        const bx = +(x0 + c * (blockW + gap)).toFixed(1);
        const by = baseY - blockH;
        towersSvg.push(
          `<rect x="${bx}" y="${by}" width="${blockW}" height="${blockH}" rx="2.5" fill="${pal.squares[0]}"/>`
        );
      }
    } else {
      for (let r = 0; r < rows; r++) {
        const ratio = rows === 1 ? 1 : r / (rows - 1);
        const shadeIdx = Math.min(4, Math.max(1, 1 + Math.floor(ratio * 3.99)));
        const fill = pal.squares[shadeIdx];
        for (let c = 0; c < towerCols; c++) {
          const bx = +(x0 + c * (blockW + gap)).toFixed(1);
          const by = baseY - (r + 1) * blockH - r * gap;
          const delay = (0.1 + mi * 0.16 + r * 0.055 + c * 0.015).toFixed(2);
          towersSvg.push(
            `<rect class="blk" x="${bx}" y="${by}" width="${blockW}" height="${blockH}" rx="2.5" fill="${fill}" style="animation-delay:${delay}s"/>`
          );
        }
      }
    }

    const topY =
      rows === 0 ? baseY - blockH - 14 : baseY - rows * blockH - (rows - 1) * gap - 14;
    const numDelay = (0.25 + mi * 0.16 + rows * 0.055).toFixed(2);

    towersSvg.push(
      `<text class="num" x="${(x0 + towerW / 2).toFixed(1)}" y="${topY}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="18" font-weight="700" fill="${pal.text}" style="animation-delay:${numDelay}s">${esc(valStr)}</text>`
    );
    towersSvg.push(
      `<text x="${(x0 + towerW / 2).toFixed(1)}" y="${baseY + 28}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="13" fill="${pal.secondary}">${esc(m.label)}</text>`
    );
  });

  const fontCss = await embedFontCss(regularBag.join(''), boldBag.join(''));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub statistics for ${esc(config.username)}">
  <style>
    ${fontCss}
    .blk { animation: blk-drop 11s cubic-bezier(.22,1,.36,1) infinite both; }
    .num { animation: num-in 11s ease-out infinite both; }
    @keyframes blk-drop {
      0% { opacity: 0; transform: translateY(-28px); }
      6% { opacity: 1; transform: translateY(0); }
      82% { opacity: 1; transform: translateY(0); }
      88% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 0; transform: translateY(-28px); }
    }
    @keyframes num-in {
      0% { opacity: 0; transform: translateY(-8px); }
      6% { opacity: 1; transform: translateY(0); }
      82% { opacity: 1; transform: translateY(0); }
      88% { opacity: 0; transform: translateY(-4px); }
      100% { opacity: 0; transform: translateY(-8px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .blk, .num { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(30, 42, 'git stats', pal)}
  ${sampleBadge(W, pal, data.isSample)}
  ${guides}
  <line x1="30" y1="${baseY + 4}" x2="${W - 30}" y2="${baseY + 4}" stroke="${pal.border}" stroke-width="1.2"/>
  ${towersSvg.join('\n  ')}
</svg>`;
}

// 5. LANGUAGES CARD (630x364, half width, 10x10 grid = 100 squares)
async function renderLanguages(config, data, mode, embedFontCss) {
  const W = 630;
  const H = 364;
  const pal = config.colors[mode];

  const rawLangs = (data.languages || []).filter((l) => l.size > 0);
  const totalBytes = rawLangs.reduce((s, l) => s + l.size, 0);

  let grouped = [];
  if (totalBytes > 0) {
    const top5 = rawLangs.slice(0, 5);
    const otherBytes = rawLangs.slice(5).reduce((s, l) => s + l.size, 0);
    grouped = top5.map((l) => ({ name: l.name, size: l.size }));
    if (otherBytes > 0) grouped.push({ name: 'Other', size: otherBytes });

    const exact = grouped.map((g) => (g.size / totalBytes) * 100);
    const floored = exact.map((v) => Math.floor(v));
    let rem = 100 - floored.reduce((a, b) => a + b, 0);
    const order = exact
      .map((v, i) => ({ i, frac: v - floored[i] }))
      .sort((a, b) => b.frac - a.frac);
    for (let k = 0; k < rem; k++) {
      floored[order[k].i] += 1;
    }
    grouped = grouped
      .map((g, i) => ({ name: g.name, pct: floored[i] }))
      .filter((g) => g.pct > 0);
  } else {
    grouped = [{ name: 'No language data', pct: 100 }];
  }

  const slotColors =
    pal.languages ||
    (mode === 'dark'
      ? ['#7DD3FC', '#3898FF', '#1D6CE0', '#174A8C', '#253D63', '#364B6B']
      : ['#1E3A8A', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#CBD5E1']);

  const cellColors = [];
  grouped.forEach((g, gi) => {
    const color = slotColors[Math.min(gi, slotColors.length - 1)];
    for (let k = 0; k < g.pct; k++) cellColors.push(color);
  });
  while (cellColors.length < 100) cellColors.push(pal.squares[0]);

  const gX0 = 32;
  const gY0 = 78;
  const sq = 22.5;
  const gap = 3.5;
  const gridSvg = [];

  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = +(gX0 + c * (sq + gap)).toFixed(1);
    const y = +(gY0 + r * (sq + gap)).toFixed(1);
    const delay = (0.08 + i * 0.017).toFixed(2);
    gridSvg.push(
      `<rect class="lsq" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3.5" fill="${cellColors[i]}" style="animation-delay:${delay}s"/>`
    );
  }

  const legX = 322;
  const legStartY = 102;
  const legStep = 41;
  const regularBag = ['Sample data'];
  const boldBag = ['$ cloc --languages'];

  const legendSvg = grouped.map((g, gi) => {
    const y = legStartY + gi * legStep;
    const color = slotColors[Math.min(gi, slotColors.length - 1)];
    const nameLabel = truncate(g.name, 14);
    const pctLabel = `${g.pct}%`;
    const delay = (0.2 + gi * 0.14).toFixed(2);
    regularBag.push(nameLabel);
    boldBag.push(pctLabel);
    return `<g class="leg" style="animation-delay:${delay}s">
      <rect x="${legX}" y="${y - 13}" width="15" height="15" rx="3.2" fill="${color}"/>
      <text x="${legX + 25}" y="${y}" font-family="'JetBrains Mono',monospace" font-size="16" fill="${pal.text}">${esc(nameLabel)}</text>
      <text x="${W - 30}" y="${y}" text-anchor="end" font-family="'JetBrains Mono',monospace" font-size="15.5" font-weight="700" fill="${pal.secondary}">${esc(pctLabel)}</text>
    </g>`;
  });

  const fontCss = await embedFontCss(regularBag.join(''), boldBag.join(''));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Top programming languages for ${esc(config.username)}">
  <style>
    ${fontCss}
    .lsq { transform-box: fill-box; transform-origin: center; animation: lsq-pop 12s cubic-bezier(.22,1,.36,1) infinite both; }
    .leg { animation: leg-in 12s ease-out infinite both; }
    @keyframes lsq-pop {
      0% { opacity: 0; transform: scale(0.35); }
      5% { opacity: 1; transform: scale(1); }
      82% { opacity: 1; transform: scale(1); }
      88% { opacity: 0; transform: scale(0.35); }
      100% { opacity: 0; transform: scale(0.35); }
    }
    @keyframes leg-in {
      0% { opacity: 0; transform: translateX(6px); }
      6% { opacity: 1; transform: translateX(0); }
      82% { opacity: 1; transform: translateX(0); }
      88% { opacity: 0; transform: translateX(6px); }
      100% { opacity: 0; transform: translateX(6px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .lsq, .leg { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(30, 42, 'cloc --languages', pal)}
  ${sampleBadge(W, pal, data.isSample)}
  ${gridSvg.join('\n  ')}
  ${legendSvg.join('\n  ')}
</svg>`;
}

// 6. STREAK CARD (1280x324)
async function renderStreak(config, data, mode, embedFontCss) {
  const W = 1280;
  const H = 324;
  const pal = config.colors[mode];
  const cal = data.calendar;
  const weeks = cal.weeks || [];

  const gX0 = 34;
  const gY0 = 104;
  const sq = 13.5;
  const pitch = 16.6;
  const longestIndex = new Map((cal.streaks?.longest?.dates || []).map((d, i) => [d, i]));
  const outlineColor = pal.text;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabels = [];
  let lastMonth = -1;
  let lastLabelCol = -10;
  weeks.forEach((week, wi) => {
    const firstDay = week[0];
    if (!firstDay?.date) return;
    const m = Number(firstDay.date.slice(5, 7)) - 1;
    if (m !== lastMonth && wi - lastLabelCol >= 4) {
      lastMonth = m;
      lastLabelCol = wi;
      const mx = +(gX0 + wi * pitch).toFixed(1);
      monthLabels.push(
        `<text x="${mx}" y="${gY0 - 14}" font-family="'JetBrains Mono',monospace" font-size="13" fill="${pal.secondary}">${months[m]}</text>`
      );
    }
  });

  const dayRects = [];
  const streakOutlines = [];
  weeks.forEach((week, wi) => {
    week.forEach((day, di) => {
      const x = +(gX0 + wi * pitch).toFixed(1);
      const y = +(gY0 + di * pitch).toFixed(1);
      const fill = pal.squares[Math.min(4, Math.max(0, day.level || 0))];
      const delay = (0.05 + (wi / Math.max(1, weeks.length)) * 1.25).toFixed(2);
      dayRects.push(
        `<rect class="day" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.5" fill="${fill}" style="animation-delay:${delay}s"/>`
      );
      if (longestIndex.has(day.date)) {
        const idx = longestIndex.get(day.date);
        const totalStreak = Math.max(1, longestIndex.size);
        const sDelay = (1.55 + (idx / totalStreak) * 1.1).toFixed(2);
        streakOutlines.push(
          `<rect class="stk" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.5" fill="${pal.squares[4]}" stroke="${outlineColor}" stroke-width="1.8" style="animation-delay:${sDelay}s"/>`
        );
      }
    });
  });

  const totalStr = formatNumber(cal.totalContributions || 0);
  const yearRange =
    cal.startDate && cal.endDate
      ? `${formatDateShort(cal.startDate)} - ${formatDateShort(cal.endDate)}`
      : '';

  const cur = cal.streaks?.current || { count: 0 };
  const curStr = `${cur.count} ${cur.count === 1 ? 'day' : 'days'}`;
  const curRange =
    cur.count > 0 && cur.start && cur.end
      ? `${formatDateShort(cur.start)} - ${formatDateShort(cur.end)}`
      : 'No active streak';

  const best = cal.streaks?.longest || { count: 0 };
  const bestStr = `${best.count} ${best.count === 1 ? 'day' : 'days'}`;
  const bestRange =
    best.count > 0 && best.start && best.end
      ? `${formatDateShort(best.start)} - ${formatDateShort(best.end)}`
      : 'No streak in range';

  const sideX = 958;
  const accentText = pal.squares[mode === 'dark' ? 4 : 3];
  const teal = pal.teal || accentText;
  const caption = 'Outlined squares = longest streak';

  const regularText = [
    ...months,
    caption,
    'total contributions',
    yearRange,
    'current streak',
    curRange,
    'longest streak',
    bestRange,
    'Sample data',
  ].join('');
  const boldText = ['$ git log --since="1 year ago"', totalStr, curStr, bestStr].join('');
  const fontCss = await embedFontCss(regularText, boldText);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution graph and streak for ${esc(config.username)}">
  <style>
    ${fontCss}
    .day { transform-box: fill-box; transform-origin: center; animation: day-pop 14s cubic-bezier(.22,1,.36,1) infinite both; }
    .stk { transform-box: fill-box; transform-origin: center; animation: stk-light 14s cubic-bezier(.22,1,.36,1) infinite both; }
    .stat { animation: stat-in 14s ease-out infinite both; }
    @keyframes day-pop {
      0% { opacity: 0; transform: scale(0.4); }
      4% { opacity: 1; transform: scale(1); }
      84% { opacity: 1; transform: scale(1); }
      89% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 0; transform: scale(0.4); }
    }
    @keyframes stk-light {
      0% { opacity: 0; transform: scale(0.5); }
      4% { opacity: 1; transform: scale(1.12); }
      8% { opacity: 1; transform: scale(1); }
      81% { opacity: 1; transform: scale(1); }
      86% { opacity: 0; transform: scale(0.5); }
      100% { opacity: 0; transform: scale(0.5); }
    }
    @keyframes stat-in {
      0%, 6% { opacity: 0; transform: translateX(8px); }
      13%, 84% { opacity: 1; transform: translateX(0); }
      90%, 100% { opacity: 0; transform: translateX(8px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .day, .stk, .stat { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 44, 'git log --since="1 year ago"', pal)}
  ${sampleBadge(W, pal, data.isSample)}
  <g>${monthLabels.join('')}</g>
  <g>${dayRects.join('')}</g>
  <g>${streakOutlines.join('')}</g>
  <text x="${gX0}" y="268" font-family="'JetBrains Mono',monospace" font-size="13.5" fill="${pal.secondary}">${esc(caption)}</text>
  <line x1="932" y1="74" x2="932" y2="290" stroke="${pal.border}" stroke-width="1"/>
  <g class="stat">
    <text x="${sideX}" y="94" font-family="'JetBrains Mono',monospace" font-size="13.5" fill="${pal.secondary}">total contributions</text>
    <text x="${sideX}" y="126" font-family="'JetBrains Mono',monospace" font-size="27" font-weight="700" fill="${accentText}">${esc(totalStr)}</text>
    <text x="${sideX}" y="148" font-family="'JetBrains Mono',monospace" font-size="12.5" fill="${pal.muted || pal.secondary}">${esc(yearRange)}</text>

    <text x="${sideX}" y="182" font-family="'JetBrains Mono',monospace" font-size="13.5" fill="${pal.secondary}">current streak</text>
    <text x="${sideX}" y="211" font-family="'JetBrains Mono',monospace" font-size="24" font-weight="700" fill="${teal}">${esc(curStr)}</text>
    <text x="${sideX}" y="232" font-family="'JetBrains Mono',monospace" font-size="12.5" fill="${pal.muted || pal.secondary}">${esc(curRange)}</text>

    <text x="${sideX}" y="264" font-family="'JetBrains Mono',monospace" font-size="13.5" fill="${pal.secondary}">longest streak</text>
    <text x="${sideX}" y="292" font-family="'JetBrains Mono',monospace" font-size="24" font-weight="700" fill="${accentText}">${esc(bestStr)}</text>
    <text x="${sideX}" y="311" font-family="'JetBrains Mono',monospace" font-size="12.5" fill="${pal.muted || pal.secondary}">${esc(bestRange)}</text>
  </g>
</svg>`;
}

// 7a. PROJECTS HEADING CARD (1280x74)
async function renderProjectsHeader(config, mode, embedFontCss) {
  const W = 1280;
  const H = 74;
  const pal = config.colors[mode];
  const rand = mulberry32(7711);

  const squares = [];
  const count = 26;
  const sq = 11;
  const pitch = 15;
  const startX = W - 34 - count * pitch;
  for (let i = 0; i < count; i++) {
    const lvl = 1 + Math.floor(rand() * 4);
    const delay = (0.08 + i * 0.045).toFixed(2);
    squares.push(
      `<rect class="psq" x="${startX + i * pitch}" y="31" width="${sq}" height="${sq}" rx="2.5" fill="${pal.squares[lvl]}" style="animation-delay:${delay}s"/>`
    );
  }

  const fontCss = await embedFontCss('', '$ ls projects/');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Projects section heading">
  <style>
    ${fontCss}
    .psq { transform-box: fill-box; transform-origin: center; animation: psq-pop 11s cubic-bezier(.22,1,.36,1) infinite both; }
    @keyframes psq-pop {
      0% { opacity: 0; transform: scale(0.35); }
      6% { opacity: 1; transform: scale(1); }
      82% { opacity: 1; transform: scale(1); }
      88% { opacity: 0; transform: scale(0.35); }
      100% { opacity: 0; transform: scale(0.35); }
    }
    @media (prefers-reduced-motion: reduce) {
      .psq { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 43, 'ls projects/', pal)}
  ${squares.join('\n  ')}
</svg>`;
}

// 7b. INDIVIDUAL PROJECT CARD (630x208, half width, with live GitHub stars & pushed date)
async function renderProjectCard(config, data, project, index, mode, embedFontCss) {
  const W = 630;
  const H = 208;
  const pal = config.colors[mode];
  const accent = pal.accent || pal.squares[3];
  const meta = project.repo ? data.repoMeta?.[project.repo] : null;

  const descLines = wrapText(project.description || '', 50, 2);
  const tags = (project.tags || []).slice(0, 3);
  const tagEls = [];
  let tx = 28;
  const tagY = 132;

  for (const t of tags) {
    const tw = Math.max(58, t.length * 8.4 + 24);
    tagEls.push(
      `<g>
        <rect x="${tx}" y="${tagY}" width="${tw.toFixed(1)}" height="26" rx="6" fill="${pal.tile}" stroke="${pal.border}" stroke-width="1"/>
        <text x="${(tx + tw / 2).toFixed(1)}" y="${tagY + 17}" text-anchor="middle" font-family="'JetBrains Mono',monospace" font-size="12" fill="${pal.secondary}">${esc(t)}</text>
      </g>`
    );
    tx += tw + 10;
  }

  const strip = [0, 1, 2, 3].map((i) => {
    const sx = W - 28 - (4 - i) * 12;
    const d = (0.12 + index * 0.14 + i * 0.06).toFixed(2);
    return `<rect class="pip" x="${sx}" y="28" width="8" height="8" rx="2" fill="${pal.squares[i + 1]}" style="animation-delay:${d}s"/>`;
  });

  // Live metadata footer (stars + last pushed month when fetched from GitHub)
  const metaParts = [];
  if (meta && typeof meta.stars === 'number' && meta.stars > 0) {
    metaParts.push(`${meta.stars} ${meta.stars === 1 ? 'star' : 'stars'}`);
  }
  if (meta?.pushedAt) {
    metaParts.push(`Updated ${formatMonthYear(meta.pushedAt)}`);
  }
  const liveMetaStr = metaParts.join(' · ');

  const regularText = [...descLines, ...tags, project.language || '', liveMetaStr].join('');
  const boldText = project.name || '';
  const fontCss = await embedFontCss(regularText, boldText);
  const cardDelay = (0.1 + index * 0.14).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Project ${esc(project.name)}: ${esc(project.description)}">
  <style>
    ${fontCss}
    .body { animation: proj-in 13s cubic-bezier(.22,1,.36,1) infinite both; }
    .pip { transform-box: fill-box; transform-origin: center; animation: pip-pop 13s cubic-bezier(.22,1,.36,1) infinite both; }
    @keyframes proj-in {
      0% { opacity: 0; transform: translateY(8px); }
      6% { opacity: 1; transform: translateY(0); }
      83% { opacity: 1; transform: translateY(0); }
      89% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 0; transform: translateY(8px); }
    }
    @keyframes pip-pop {
      0% { opacity: 0; transform: scale(0.3); }
      6% { opacity: 1; transform: scale(1); }
      83% { opacity: 1; transform: scale(1); }
      89% { opacity: 0; transform: scale(0.3); }
      100% { opacity: 0; transform: scale(0.3); }
    }
    @media (prefers-reduced-motion: reduce) {
      .body, .pip { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  <g class="body" style="animation-delay:${cardDelay}s">
    <rect x="28" y="28" width="11" height="11" rx="2.6" fill="${accent}"/>
    <text x="48" y="40" font-family="'JetBrains Mono',monospace" font-size="19" font-weight="700" fill="${pal.text}">${esc(truncate(project.name, 30))}</text>
    ${descLines
      .map(
        (line, i) =>
          `<text x="28" y="${78 + i * 24}" font-family="'JetBrains Mono',monospace" font-size="14.5" fill="${pal.secondary}">${esc(line)}</text>`
      )
      .join('\n    ')}
    ${tagEls.join('\n    ')}
    <circle cx="33" cy="182" r="4.8" fill="${project.languageColor || accent}"/>
    <text x="47" y="186" font-family="'JetBrains Mono',monospace" font-size="13.5" fill="${pal.secondary}">${esc(project.language || 'Code')}</text>
    ${
      liveMetaStr
        ? `<text x="580" y="186" text-anchor="end" font-family="'JetBrains Mono',monospace" font-size="12.5" fill="${pal.muted || pal.secondary}">${esc(liveMetaStr)}</text>`
        : ''
    }
    <path d="M593 185L601 177M601 177H595M601 177V183" fill="none" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  ${strip.join('\n  ')}
</svg>`;
}

// 8. LINK BUTTON CARD (296x74, width 23% in README)
async function renderLinkCard(config, link, index, mode, embedFontCss) {
  const W = 296;
  const H = 74;
  const pal = config.colors[mode];
  const accent = pal.accent || pal.squares[3];
  const iconSvg = getSimpleIconMarkup(link.icon, accent);

  const label = link.label || '';
  const iconSize = 23;
  const estTextW = label.length * 10.6;
  const gap = 12;
  const totalW = iconSize + gap + estTextW;
  const startX = (W - totalW) / 2;
  const delay = (0.1 + index * 0.14).toFixed(2);

  const fontCss = await embedFontCss('', label);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} link">
  <style>
    ${fontCss}
    .btn { transform-box: fill-box; transform-origin: center; animation: btn-in 12s cubic-bezier(.22,1,.36,1) infinite both; }
    @keyframes btn-in {
      0% { opacity: 0; transform: scale(0.92); }
      6% { opacity: 1; transform: scale(1); }
      83% { opacity: 1; transform: scale(1); }
      89% { opacity: 0; transform: scale(0.92); }
      100% { opacity: 0; transform: scale(0.92); }
    }
    @media (prefers-reduced-motion: reduce) {
      .btn { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  <g class="btn" style="animation-delay:${delay}s">
    <svg x="${startX.toFixed(1)}" y="${(H - iconSize) / 2}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24">${iconSvg}</svg>
    <text x="${(startX + iconSize + gap).toFixed(1)}" y="43" font-family="'JetBrains Mono',monospace" font-size="17" font-weight="700" fill="${pal.text}">${esc(label)}</text>
  </g>
</svg>`;
}

// 9. FOOTER CARD (1280x122)
async function renderFooter(config, mode, embedFontCss) {
  const W = 1280;
  const H = 122;
  const pal = config.colors[mode];

  const count = 73;
  const sq = 13;
  const pitch = 16.6;
  const x0 = 34;
  const barY = 56;

  const track = [];
  const fills = [];
  for (let i = 0; i < count; i++) {
    const x = +(x0 + i * pitch).toFixed(1);
    const ratio = i / (count - 1);
    const shade = Math.min(4, Math.max(1, 1 + Math.floor(ratio * 3.99)));
    const delay = (0.1 + i * 0.025).toFixed(2);
    track.push(`<rect x="${x}" y="${barY}" width="${sq}" height="${sq}" rx="2.5" fill="${pal.squares[0]}"/>`);
    fills.push(
      `<rect class="fsq" x="${x}" y="${barY}" width="${sq}" height="${sq}" rx="2.5" fill="${pal.squares[shade]}" style="animation-delay:${delay}s"/>`
    );
  }

  const doneText = 'Everything up-to-date';
  const fontCss = await embedFontCss(doneText, '$ git push origin main');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="git push origin main — Everything up-to-date">
  <style>
    ${fontCss}
    .fsq { transform-box: fill-box; transform-origin: center; animation: fsq-fill 11s cubic-bezier(.22,1,.36,1) infinite both; }
    .done { animation: done-in 11s ease-out infinite both; }
    @keyframes fsq-fill {
      0% { opacity: 0; transform: scale(0.35); }
      4% { opacity: 1; transform: scale(1); }
      82% { opacity: 1; transform: scale(1); }
      88% { opacity: 0; transform: scale(0.35); }
      100% { opacity: 0; transform: scale(0.35); }
    }
    @keyframes done-in {
      0%, 17% { opacity: 0; transform: translateY(4px); }
      23%, 82% { opacity: 1; transform: translateY(0); }
      88%, 100% { opacity: 0; transform: translateY(4px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .fsq, .done { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  </style>
  ${cardChrome(W, H, pal)}
  ${terminalTitle(34, 39, 'git push origin main', pal)}
  <g>${track.join('')}</g>
  <g>${fills.join('')}</g>
  <text class="done" x="34" y="100" font-family="'JetBrains Mono',monospace" font-size="14.5" fill="${pal.secondary}">${esc(doneText)}</text>
</svg>`;
}

function validateSvg(name, svg) {
  const issues = [];
  if (!svg.startsWith('<svg ') || !svg.trimEnd().endsWith('</svg>')) {
    issues.push('does not start with <svg and end with </svg>');
  }
  if (/<script\b/i.test(svg) || /javascript:/i.test(svg)) {
    issues.push('contains forbidden script');
  }
  if (/:hover\b/i.test(svg)) {
    issues.push('contains forbidden :hover');
  }
  if (/(?:href|src)\s*=\s*["']https?:/i.test(svg) || /url\(\s*['"]?https?:/i.test(svg)) {
    issues.push('contains external URL reference');
  }
  if (!svg.includes('data:font/woff2;base64,')) {
    issues.push('missing embedded subsetted JetBrains Mono woff2');
  }
  if (!svg.includes('prefers-reduced-motion: reduce')) {
    issues.push('missing prefers-reduced-motion rule');
  }
  const bareAmp = svg.replace(/&(?:amp|lt|gt|quot|#39|#x[0-9a-fA-F]+|#[0-9]+);/g, '').includes('&');
  if (bareAmp) {
    issues.push('contains unescaped ampersand (&)');
  }
  const openG = (svg.match(/<g\b[^>]*>/g) || []).length;
  const closeG = (svg.match(/<\/g>/g) || []).length;
  if (openG !== closeG) {
    issues.push(`unbalanced <g> tags (${openG} open vs ${closeG} close)`);
  }
  if (issues.length > 0) {
    throw new Error(`SVG validation failed for ${name}: ${issues.join('; ')}`);
  }
}

function pictureTag(config, baseName, alt, width, hashes) {
  // Using raw.githubusercontent.com with content-hash query ensures GitHub Camo refreshes immediately on every update
  const base = `https://raw.githubusercontent.com/${config.username}/${config.username}/main/profile/cards`;
  const dv = hashes.get(`${baseName}-dark.svg`) || '';
  const lv = hashes.get(`${baseName}-light.svg`) || '';
  const dq = dv ? `?v=${dv}` : '';
  const lq = lv ? `?v=${lv}` : '';
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}/${baseName}-dark.svg${dq}"><source media="(prefers-color-scheme: light)" srcset="${base}/${baseName}-light.svg${lq}"><img alt="${esc(alt)}" src="${base}/${baseName}-dark.svg${dq}" width="${width}"></picture>`;
}

function buildReadme(config, hashes) {
  const projects = (config.projects || []).slice(0, 4);
  const links = (config.links || []).slice(0, 4);

  const lines = [
    `<p align="center">`,
    `  ${pictureTag(config, 'header', `${config.headerName} — ${config.role}`, '100%', hashes)}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag(config, 'highlights', `Engineering highlights of ${config.username}`, '100%', hashes)}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag(config, 'about', `About ${config.username} git commit log`, '100%', hashes)}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag(config, 'architecture', `AMR_OMNI_2027 robotics system architecture pipeline`, '100%', hashes)}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag(config, 'stack', `Tech stack of ${config.username}`, '100%', hashes)}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag(config, 'projects-header', `Projects by ${config.username}`, '100%', hashes)}`,
    `</p>`,
    ``,
  ];

  // Featured projects placed prominently before raw metrics for recruiters
  for (let i = 0; i < projects.length; i += 2) {
    lines.push(`<p align="center">`);
    for (let j = i; j < Math.min(i + 2, projects.length); j++) {
      const p = projects[j];
      lines.push(
        `  <a href="${esc(p.url)}">${pictureTag(config, `project-${j + 1}`, `${p.name} — ${p.description}`, '49%', hashes)}</a>`
      );
    }
    lines.push(`</p>`);
    lines.push(``);
  }

  lines.push(`<p align="center">`);
  lines.push(`  ${pictureTag(config, 'stats', `GitHub statistics of ${config.username}`, '49%', hashes)}`);
  lines.push(`  ${pictureTag(config, 'languages', `Top programming languages of ${config.username}`, '49%', hashes)}`);
  lines.push(`</p>`);
  lines.push(``);

  lines.push(`<p align="center">`);
  lines.push(`  ${pictureTag(config, 'streak', `GitHub contribution calendar and streak of ${config.username}`, '100%', hashes)}`);
  lines.push(`</p>`);
  lines.push(``);

  if (links.length > 0) {
    lines.push(`<p align="center">`);
    links.forEach((l, i) => {
      lines.push(
        `  <a href="${esc(l.url)}">${pictureTag(config, `link-${i + 1}`, `${l.label} — ${config.username}`, '23%', hashes)}</a>`
      );
    });
    lines.push(`</p>`);
    lines.push(``);
  }

  lines.push(`<p align="center">`);
  lines.push(`  ${pictureTag(config, 'footer', 'git push origin main — Everything up-to-date', '100%', hashes)}`);
  lines.push(`</p>`);
  lines.push(``);

  return lines.join('\n');
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  let data;
  try {
    data = JSON.parse(await fs.readFile(DATA_PATH, 'utf8'));
  } catch {
    data = buildSampleData(config.username);
  }

  const [mosaic, embedFontCss] = await Promise.all([
    buildAvatarMosaic(config),
    createFontSubsetter(),
  ]);

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const jobs = [];
  for (const mode of ['light', 'dark']) {
    jobs.push(['header', mode, () => renderHeader(config, mode, mosaic, embedFontCss)]);
    jobs.push(['highlights', mode, () => renderHighlights(config, mode, embedFontCss)]);
    jobs.push(['about', mode, () => renderAbout(config, mode, embedFontCss)]);
    jobs.push(['architecture', mode, () => renderArchitecture(config, mode, embedFontCss)]);
    jobs.push(['stack', mode, () => renderStack(config, mode, embedFontCss)]);
    jobs.push(['stats', mode, () => renderStats(config, data, mode, embedFontCss)]);
    jobs.push(['languages', mode, () => renderLanguages(config, data, mode, embedFontCss)]);
    jobs.push(['streak', mode, () => renderStreak(config, data, mode, embedFontCss)]);
    jobs.push(['projects-header', mode, () => renderProjectsHeader(config, mode, embedFontCss)]);
    (config.projects || []).slice(0, 4).forEach((p, i) => {
      jobs.push([`project-${i + 1}`, mode, () => renderProjectCard(config, data, p, i, mode, embedFontCss)]);
    });
    (config.links || []).slice(0, 4).forEach((l, i) => {
      jobs.push([`link-${i + 1}`, mode, () => renderLinkCard(config, l, i, mode, embedFontCss)]);
    });
    jobs.push(['footer', mode, () => renderFooter(config, mode, embedFontCss)]);
  }

  let totalBytes = 0;
  const hashes = new Map();
  for (const [base, mode, fn] of jobs) {
    const fileName = `${base}-${mode}.svg`;
    const svg = await fn();
    validateSvg(fileName, svg);
    await fs.writeFile(path.join(CARDS_DIR, fileName), svg + '\n', 'utf8');
    hashes.set(fileName, shortHash(svg));
    totalBytes += Buffer.byteLength(svg, 'utf8');
  }

  const readme = buildReadme(config, hashes);
  await fs.writeFile(README_PATH, readme, 'utf8');

  console.log(
    `Rendered & validated ${jobs.length} SVG cards (${(totalBytes / 1024).toFixed(1)} KB total, mode=${data.isSample ? 'SAMPLE DATA' : 'LIVE DATA'}) and wrote README.md.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
