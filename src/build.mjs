import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  site, contacts, about, experience, skills, stats, clients, services, process as steps,
  testimonials, pricing, faq, projects, posts,
} from './data.mjs';
import { storeCategories, storeProducts } from './store.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const SITE_URL = 'https://laipiaozii.com';
const PAYMENT_ADDRESS = 'TLuqQUBhVKe34TeRc7yCcxRrGtXWizRVbY';

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const BRAND = {
  telegram: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
  signal: 'M12 0q-.934 0-1.83.139l.17 1.111a11 11 0 0 1 3.32 0l.172-1.111A12 12 0 0 0 12 0M9.152.34A12 12 0 0 0 5.77 1.742l.584.961a10.8 10.8 0 0 1 3.066-1.27zm5.696 0-.268 1.094a10.8 10.8 0 0 1 3.066 1.27l.584-.962A12 12 0 0 0 14.848.34M12 2.25a9.75 9.75 0 0 0-8.539 14.459c.074.134.1.292.064.441l-1.013 4.338 4.338-1.013a.62.62 0 0 1 .441.064A9.7 9.7 0 0 0 12 21.75c5.385 0 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25m-7.092.068a12 12 0 0 0-2.59 2.59l.909.664a11 11 0 0 1 2.345-2.345zm14.184 0-.664.909a11 11 0 0 1 2.345 2.345l.909-.664a12 12 0 0 0-2.59-2.59M1.742 5.77A12 12 0 0 0 .34 9.152l1.094.268a10.8 10.8 0 0 1 1.269-3.066zm20.516 0-.961.584a10.8 10.8 0 0 1 1.27 3.066l1.093-.268a12 12 0 0 0-1.402-3.383M.138 10.168A12 12 0 0 0 0 12q0 .934.139 1.83l1.111-.17A11 11 0 0 1 1.125 12q0-.848.125-1.66zm23.723.002-1.111.17q.125.812.125 1.66c0 .848-.042 1.12-.125 1.66l1.111.172a12.1 12.1 0 0 0 0-3.662M1.434 14.58l-1.094.268a12 12 0 0 0 .96 2.591l-.265 1.14 1.096.255.36-1.539-.188-.365a10.8 10.8 0 0 1-.87-2.35m21.133 0a10.8 10.8 0 0 1-1.27 3.067l.962.584a12 12 0 0 0 1.402-3.383zm-1.793 3.848a11 11 0 0 1-2.345 2.345l.664.909a12 12 0 0 0 2.59-2.59zm-19.959 1.1L.357 21.48a1.8 1.8 0 0 0 2.162 2.161l1.954-.455-.256-1.095-1.953.455a.675.675 0 0 1-.81-.81l.454-1.954zm16.832 1.769a10.8 10.8 0 0 1-3.066 1.27l.268 1.093a12 12 0 0 0 3.382-1.402zm-10.94.213-1.54.36.256 1.095 1.139-.266c.814.415 1.683.74 2.591.961l.268-1.094a10.8 10.8 0 0 1-2.35-.869zm3.634 1.24-.172 1.111a12.1 12.1 0 0 0 3.662 0l-.17-1.111q-.812.125-1.66.125a11 11 0 0 1-1.66-.125',
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};

const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
  'arrow-up-right': '<path d="M7 7h10v10M7 17 17 7"/>',
  'arrow-up': '<path d="M12 19V5M5 12l7-7 7 7"/>',
  'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  copy: '<rect width="13" height="13" x="9" y="9" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  candlestick: '<path d="M8 4v3M8 15v3M5.5 7h5v8h-5zM16 2v3M16 18v3M13.5 5h5v13h-5z"/>',
  store: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01M6 18h.01"/><circle cx="17" cy="6" r="1"/><circle cx="17" cy="18" r="1"/>',
  messages: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  code: '<path d="m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16"/>',
  layout: '<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="9" height="7" x="3" y="14" rx="1"/><rect width="5" height="7" x="16" y="14" rx="1"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1 1 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  package: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73zm1 .27V12"/><path d="M3.29 7 12 12l8.71-5M7.5 4.27l9 5.15"/>',
  'arrow-up-down': '<path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>',
  bag: '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  'chevrons-left': '<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/>',
  'chevrons-right': '<path d="m6 17 5-5-5-5M13 17l5-5-5-5"/>',
  bolt: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  lifebuoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  languages: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/>',
  quote: '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1a6 6 0 0 0 6-6V5a2 2 0 0 0-2-2zM5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1a6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
};

function icon(name, size = 18) {
  const body = ICONS[name];
  if (!body) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function brand(name, size = 18) {
  const d = BRAND[name];
  if (!d) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
}

function inlineMd(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return '\u0001' + (codes.length - 1) + '\u0001';
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) =>
    `<a href="${href}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`);
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => '<code>' + codes[Number(i)] + '</code>');
  return s;
}

function mdToHtml(md = '') {
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const toc = [];
  let i = 0;
  let headingId = 0;

  const isBlockStart = (ln) =>
    /^#{2,3}\s/.test(ln) || /^```/.test(ln) || /^[-*]\s/.test(ln) ||
    /^\d+\.\s/.test(ln) || /^>/.test(ln) || /^\|/.test(ln);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      i++;
      const code = [];
      while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i++; }
      i++;
      out.push(
        '<div class="codeblock">' +
          '<div class="codeblock-head"><span class="codeblock-lang">' + esc(lang || 'text') + '</span>' +
          '<button class="copy-code" type="button" data-copy aria-label="复制代码">' + icon('copy', 14) + '<span>复制</span></button></div>' +
          '<pre><code>' + esc(code.join('\n')) + '</code></pre>' +
        '</div>'
      );
      continue;
    }

    const h = line.match(/^(#{2,3})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const raw = h[2].trim();
      const id = 's' + headingId++;
      toc.push({ level, id, text: raw.replace(/[*`]/g, '') });
      out.push(`<h${level} id="${id}">${inlineMd(esc(raw))}</h${level}>`);
      i++;
      continue;
    }

    if (/^\|/.test(line)) {
      const splitRow = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const head = splitRow(line);
      let j = i + 1;
      if (j < lines.length && /^\|[\s:|-]+\|?$/.test(lines[j].trim())) j++;
      const rows = [];
      while (j < lines.length && /^\|/.test(lines[j])) { rows.push(splitRow(lines[j])); j++; }
      out.push(
        '<div class="table-wrap"><table><thead><tr>' +
          head.map((c) => `<th>${inlineMd(esc(c))}</th>`).join('') +
          '</tr></thead><tbody>' +
          rows.map((r) => '<tr>' + r.map((c) => `<td>${inlineMd(esc(c))}</td>`).join('') + '</tr>').join('') +
          '</tbody></table></div>'
      );
      i = j;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ''));
        i++;
      }
      out.push('<ul>' + items.map((t) => `<li>${inlineMd(esc(t))}</li>`).join('') + '</ul>');
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      out.push('<ol>' + items.map((t) => `<li>${inlineMd(esc(t))}</li>`).join('') + '</ol>');
      continue;
    }

    if (/^>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push('<blockquote><p>' + inlineMd(esc(buf.join(' '))) + '</p></blockquote>');
      continue;
    }

    const buf = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i].trim())) {
      buf.push(lines[i].trim());
      i++;
    }
    out.push('<p>' + inlineMd(esc(buf.join(' '))) + '</p>');
  }

  return { html: out.join('\n'), toc };
}

const PLAIN = (md = '') => String(md).replace(/[#>*`|\-]/g, ' ').replace(/\s+/g, ' ').trim();

/* ------------------------------------------------------------------ */
/* Shared page chrome                                                  */
/* ------------------------------------------------------------------ */

const navItems = [
  ['home', '首页', 'index.html'],
  ['projects', '项目', 'projects/index.html'],
  ['docs', '文档', 'docs/index.html'],
  ['store', '店铺', 'store/index.html'],
  ['blog', '博客', 'blog/index.html'],
  ['contact', '联系我们', 'contact/index.html'],
];

function socialLinks() {
  return contacts.map((c) => {
    const label = c.label;
    const inner = c.icon === 'telegram' ? brand('telegram') : c.icon === 'signal' ? brand('signal') : icon('mail');
    return `<a class="icon-btn social-link" href="${c.url}" aria-label="${label}" title="${label}"${c.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`;
  }).join('');
}

function header(active, p) {
  const links = navItems.map(([key, label, href]) =>
    `<a class="nav-link${key === active ? ' is-active' : ''}" href="${p}${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a>`
  ).join('');
  const mobileLinks = navItems.map(([key, label, href]) =>
    `<a class="mobile-nav-link${key === active ? ' is-active' : ''}" href="${p}${href}"${key === active ? ' aria-current="page"' : ''}>${label}${icon('arrow-right', 16)}</a>`
  ).join('');

  return `<header class="site-header">
  <div class="container header-inner">
    <div class="header-brand">
      <a class="brand" href="${p}index.html" aria-label="矮子技术 — 首页">
        <img class="brand-logo logo-light" src="${p}assets/logo-light.svg" alt="矮子技术" width="153" height="37">
        <img class="brand-logo logo-dark" src="${p}assets/logo-dark.svg" alt="矮子技术" width="153" height="37">
      </a>
    </div>
    <nav class="main-nav" aria-label="主导航">${links}</nav>
    <div class="header-actions">
      <button class="search-trigger" type="button" data-search-open aria-label="搜索">
        ${icon('search', 16)}<span class="search-trigger-label">搜索...</span><span class="search-keys"><kbd>${active === 'store' ? 'Ctrl' : '⌃'}</kbd><kbd>K</kbd></span>
      </button>
      <div class="lang-wrap" data-dropdown>
        <button class="lang-btn" type="button" aria-haspopup="true" aria-expanded="false">
          ${icon('languages', 16)}<span>中文</span>
        </button>
        <div class="dropdown-menu" role="menu">
          <button class="dropdown-item is-active" type="button" role="menuitem">${icon('check', 14)}<span>中文</span></button>
          <button class="dropdown-item" type="button" role="menuitem" data-lang-en>${icon('languages', 14)}<span>English</span></button>
        </div>
      </div>
      <button class="icon-btn theme-toggle" type="button" aria-label="切换主题" title="切换主题">
        <span class="theme-icon theme-sun">${icon('sun', 17)}</span>
        <span class="theme-icon theme-moon">${icon('moon', 17)}</span>
      </button>
      <div class="header-socials">${socialLinks()}</div>
      <button class="icon-btn menu-toggle" type="button" aria-label="打开菜单" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
        <span class="menu-icon menu-open">${icon('menu', 20)}</span>
        <span class="menu-icon menu-close">${icon('close', 20)}</span>
      </button>
    </div>
  </div>
  <div class="mobile-menu" id="mobile-menu" hidden>
    <nav class="mobile-nav" aria-label="移动导航">${mobileLinks}</nav>
    <div class="mobile-menu-foot">
      <div class="mobile-socials">${socialLinks()}</div>
      <span class="mobile-lang">${icon('globe', 14)} 中文</span>
    </div>
  </div>
  <div class="menu-backdrop" data-menu-close hidden></div>
</header>`;
}

function searchModal() {
  return `<div class="search-modal" id="search-modal" hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">
    <h2 class="sr-only" id="search-title">搜索</h2>
    <div class="search-input-row">
      ${icon('search', 18)}
      <input id="search-input" type="text" placeholder="搜索项目、文档、文章…" autocomplete="off" spellcheck="false" aria-label="搜索关键词">
      <kbd>Esc</kbd>
    </div>
    <div class="search-results" id="search-results"></div>
    <div class="search-hint">
      <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
      <span><kbd>Enter</kbd> 打开</span>
      <span><kbd>Esc</kbd> 关闭</span>
    </div>
  </div>
</div>`;
}

function footer(p, withTop) {
  return `<div class="footer-divider" aria-hidden="true"></div>
<footer class="site-footer">
  <div class="container footer-inner">
    <p>${site.copyright}</p>
    <div class="footer-socials">${socialLinks()}</div>
  </div>
</footer>
${withTop ? `<button class="to-top" type="button" aria-label="回到顶部">${icon('arrow-up', 18)}</button>` : ''}`;
}

function layout({ title, description, p, active, page, body, scripts = '', extraHead = '' }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-MU0QDFLVx4IeDC2V1uxm1D+AGKht8io2Nyyf5BfK/IU='; style-src 'self' 'unsafe-inline' https://fonts.bunny.net; font-src https://fonts.bunny.net data:; img-src 'self' data:; connect-src 'self' https://formsubmit.co; form-action 'self' https://formsubmit.co; base-uri 'self'; object-src 'none'">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta id="meta-theme-color" name="theme-color" content="#18181b">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description || 'Project showcase, documentation and contact.')}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description || site.bio)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE_URL}/">
  <meta property="og:image" content="${SITE_URL}/assets/og.svg">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description || site.bio)}">
  <meta name="twitter:image" content="${SITE_URL}/assets/og.svg">
  <link rel="icon" href="${p}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${p}assets/icon-180.png">
  <link rel="manifest" href="${p}manifest.webmanifest">
  <link rel="preconnect" href="https://fonts.bunny.net">
  <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700|ibm-plex-mono:400,500" rel="stylesheet">
  <script>(function(){try{document.documentElement.classList.add('js');var t=localStorage.getItem('laipiaozi-theme');var d=t?t!=='light':true;document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark')}})();</script>
  <link rel="stylesheet" href="${p}assets/style.css">
  ${extraHead}
</head>
<body data-root="${p}" data-page="${page}">
  <a class="skip-link" href="#main">跳到主要内容</a>
  ${header(active, p)}
  <main id="main">${body}</main>
  ${footer(p, ['home', 'store', 'store-detail', 'store-lookup'].includes(page))}
  ${searchModal()}
  <div class="toast-wrap" id="toast-wrap" aria-live="polite" aria-atomic="true"></div>
  <script src="${p}assets/search-index.js" defer></script>
  ${scripts}
  <script src="${p}assets/app.js" defer></script>
</body>
</html>
`;
}

function sectionAction(link) {
  if (!link) return '';
  return `<a class="btn btn-secondary section-action" href="${link.href}">${link.label}${icon('arrow-right', 20)}</a>`;
}

function sectionHead(eyebrow, title, desc, link) {
  return `<div class="section-head" data-reveal>
    <div>
      <p class="eyebrow">${eyebrow}</p>
      <h2>${title}</h2>
      ${desc ? `<p class="section-desc">${desc}</p>` : ''}
    </div>
    ${sectionAction(link)}
  </div>`;
}

function sectionHeadSplit(eyebrow, title, desc, link) {
  return `<div class="section-head section-head-split" data-reveal>
    <div class="section-head-main">
      <p class="eyebrow">${eyebrow}</p>
      <h2>${title}</h2>
    </div>
    <div class="section-head-side">
      ${desc ? `<p class="section-desc">${desc}</p>` : ''}
      ${sectionAction(link)}
    </div>
  </div>`;
}

function sectionHeadCenter(eyebrow, title, desc) {
  return `<div class="section-head section-head-center" data-reveal>
    <p class="eyebrow">${eyebrow}</p>
    <h2>${title}</h2>
    ${desc ? `<p class="section-desc">${desc}</p>` : ''}
  </div>`;
}

function chips(items) {
  return `<ul class="chips">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

function marquee(items, className = '') {
  const group = items.map((t) => `<span class="pill">${esc(t)}</span>`).join('');
  const half = group.repeat(3);
  return `<div class="marquee ${className}" aria-hidden="true"><div class="marquee-track">${half}${half}</div></div>`;
}

function skillMarquee(items, className = '') {
  const group = items
    .map((t) => `<span class="skill-word">${esc(t)}</span><span class="skill-sep" aria-hidden="true">✦</span>`)
    .join('');
  return `<div class="marquee skills-marquee ${className}" aria-hidden="true"><div class="marquee-track">${group}${group}</div></div>`;
}

function projectCard(proj, p, opts = {}) {
  const cls = ['project-card'];
  if (opts.large) cls.push('is-large');
  if (opts.compact) cls.push('is-compact');
  const href = `${p}projects/${proj.slug}/index.html`;
  const tags = opts.compact
    ? ''
    : `<div class="project-foot">
        <ul class="project-tags">
          <li class="tag-category">${esc(proj.category)}</li>
          ${proj.tags.slice(0, 3).map((t) => `<li>${esc(t)}</li>`).join('')}
        </ul>
        ${opts.hideArrow ? '' : `<span class="project-arrow">${icon('arrow-up-right', 16)}</span>`}
      </div>`;
  return `<article class="${cls.join(' ')}" data-reveal data-category="${esc(proj.category)}" data-tags="${esc(proj.tags.join('|'))}">
    <a class="project-media" href="${href}" tabindex="-1" aria-hidden="true">
      <span class="media-grid"></span>
      <span class="media-glow"></span>
      <span class="media-icon">${icon(proj.icon, opts.iconSize || (opts.compact ? 32 : 38))}</span>
    </a>
    <div class="project-body">
      <div class="project-head">
        <h3><a href="${href}">${esc(proj.name)}</a></h3>
        <span class="project-year">${proj.year}</span>
      </div>
      <p class="project-summary">${esc(proj.summary)}</p>
      ${tags}
    </div>
  </article>`;
}

function postRow(post, p) {
  return `<article class="post-row" data-reveal>
    <a class="post-row-link" href="${p}blog/${post.slug}/index.html">
      <div class="post-meta">
        <span>${esc(post.dateText)}</span>
        <span class="post-meta-dot" aria-hidden="true">·</span>
        <span>${esc(post.reading)}</span>
      </div>
      <div class="post-main">
        <h3>${esc(post.title)}</h3>
        <p>${esc(post.summary)}</p>
      </div>
      <span class="post-arrow">${icon('arrow-up-right', 18)}</span>
    </a>
  </article>`;
}

function postCard(post, p) {
  return `<article class="post-card" data-reveal data-tags="${esc(post.tags.join('|'))}">
    <a class="post-card-link" href="${p}blog/${post.slug}/index.html">
      <div class="post-card-top">
        <span class="tag-plain">${esc(post.tags[0])}</span>
        <span class="post-card-date">${esc(post.dateText)} · ${esc(post.reading)}</span>
      </div>
      <h3>${esc(post.title)}</h3>
      <p>${esc(post.summary)}</p>
    </a>
  </article>`;
}

function pageHero(title, desc, eyebrow = '') {
  return `<section class="page-hero">
    <div class="container">
      ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
      <h1>${title}</h1>
      ${desc ? `<p class="page-desc">${desc}</p>` : ''}
    </div>
  </section>`;
}

function ctaSection(p) {
  return `<section class="section cta-section">
    <div class="container">
      <div class="cta-panel" data-reveal>
        <div class="cta-glow" aria-hidden="true"></div>
        <div class="cta-ascii" aria-hidden="true"><canvas class="cta-plus"></canvas></div>
        <div class="cta-inner">
          <div class="cta-copy">
            <h2>心中已有项目构想</h2>
            <p>告诉我你想开发什么。从架构设计到产品生产，我都能提供帮助。</p>
          </div>
          <div class="cta-actions">
            <a class="btn btn-primary" href="${p}contact/index.html">联系我们${icon('arrow-right', 20)}</a>
            <a class="btn btn-secondary" href="${p}docs/index.html">阅读文档</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

function buildHome() {
  const p = '';
  const featured = projects.filter((x) => x.featured).slice(0, 3);
  const featuredHtml =
    projectCard(featured[0], p, { large: true }) +
    featured.slice(1).map((x) => projectCard(x, p)).join('');

  const statHtml = stats.map((s) => `<div class="stat" data-reveal>
      <div class="stat-value">${s.value}<span>${s.suffix}</span></div>
      <div class="stat-label">${s.label}</div>
    </div>`).join('');

  const servicesHtml = services.map((s, idx) => `<div class="service-row" data-reveal>
      <span class="service-num">0${idx + 1}</span>
      <span class="service-icon">${icon(s.icon, 20)}</span>
      <div class="service-copy"><h3>${s.title}</h3><p>${s.description}</p></div>
    </div>`).join('');

  const stepsHtml = steps.map((s, idx) => `<div class="step" data-reveal>
      <div class="step-top"><span class="step-num">0${idx + 1}</span><span class="step-icon">${icon(s.icon, 20)}</span></div>
      <h3>${s.title}</h3>
      <p>${s.description}</p>
    </div>`).join('');

  const experienceHtml = experience.map((e) => `<li class="timeline-item">
      <p class="timeline-period">${e.period}</p>
      <h4>${e.title} <span class="timeline-org">· ${e.org}</span></h4>
      <p class="timeline-desc">${e.description}</p>
    </li>`).join('');

  const quoteCard = (t, large) => {
    const initials = t.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
    return `<figure class="quote-card${large ? ' is-large' : ''}" data-reveal>
      ${large ? `<span class="quote-mark" aria-hidden="true">${icon('quote', 36)}</span>` : ''}
      <blockquote>${esc(t.quote)}</blockquote>
      <figcaption>
        <span class="quote-avatar">${initials}</span>
        <span class="quote-person"><strong>${esc(t.name)}</strong><small>${esc(t.role)}</small></span>
      </figcaption>
    </figure>`;
  };
  const testimonialsHtml = quoteCard(testimonials[0], true);
  const smallQuotes = testimonials.slice(1).map((t) => quoteCard(t, false)).join('');

  const storeFeatured = storeProducts.filter((x) => !x.slug.startsWith('demo-'));
  const storeTrack = storeFeatured.map((x) => storeCard(x, p)).join('');
  const storeRowA = storeFeatured.slice(0, 5).map((x) => storeCard(x, p, { small: true })).join('');
  const storeRowB = storeFeatured.slice(5).map((x) => storeCard(x, p, { small: true })).join('');

  const pricingHtml = pricing.map((plan) => `<div class="price-card${plan.highlight ? ' is-highlight' : ''}" data-reveal>
      <div class="price-head">
        <h3>${plan.name}</h3>
        ${plan.badge ? `<span class="price-badge">${plan.badge}</span>` : ''}
      </div>
      <p class="price-desc">${plan.description}</p>
      <div class="price"><span class="price-amount">${plan.price}</span><span class="price-billing"><span class="price-period">&nbsp;</span><span class="price-unit">${plan.unit}</span></span></div>
      <ul class="price-features">${plan.features.map((f) => `<li>${icon('circle-check', 20)}<span>${f}</span></li>`).join('')}</ul>
      <a class="btn ${plan.highlight ? 'btn-primary' : 'btn-secondary'} btn-block" href="${p}store/${plan.slug}/index.html?buy=1">${plan.cta}</a>
    </div>`).join('');

  const postsHtml = posts.slice(0, 3).map((x) => postRow(x, p)).join('');

  const faqHtml = faq.map((f, idx) => `<details class="faq-item"${idx === 0 ? ' open' : ''}>
      <summary><span>${f.question}</span><span class="faq-icon">${icon('chevron', 18)}</span></summary>
      <div class="faq-answer"><p>${f.answer}</p></div>
    </details>`).join('');

  const aboutSocials = contacts.map((c) => {
    const inner = c.icon === 'telegram' ? brand('telegram', 20) : c.icon === 'signal' ? brand('signal', 20) : icon('mail', 20);
    return `<a class="about-social" href="${c.url}" aria-label="${c.label}" title="${c.label}"${c.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`;
  }).join('');

  const body = `
  <section class="hero">
    <div class="hero-grid" aria-hidden="true"></div>
    <div class="hero-glow" aria-hidden="true"></div>
    <div class="hero-terminal" aria-hidden="true"><canvas class="hero-terminal-canvas"></canvas></div>
    <div class="container hero-inner">
      <div class="hero-badges">
        <span class="hero-avatar-wrap"><img class="hero-avatar" src="assets/avatar.jpg" alt="矮子技术的头像" width="36" height="36"></span>
        <span class="status-pill status-available"><span class="ping"><i></i></span>可工作</span>
        <span class="status-pill status-location">${icon('map-pin', 14)}<span>${site.location}</span></span>
      </div>
      <h1 class="hero-title"><span>${site.name}</span><span class="text-shimmer">${site.title}</span></h1>
      <p class="hero-bio">${site.bio}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="projects/index.html">查看项目${icon('arrow-right', 20)}</a>
        <a class="btn btn-secondary" href="contact/index.html">联系我</a>
      </div>
      <div class="hero-stack">${marquee(skills, 'hero-stack-marquee')}</div>
    </div>
  </section>

  <section class="clients">
    <div class="container">
      <p class="clients-label" data-reveal>深受团队信赖</p>
      <ul class="clients-logos" data-reveal>${clients.map((c) => `<li><span>${c}</span></li>`).join('')}</ul>
    </div>
  </section>

  <section class="stats-section">
    <div class="container"><div class="stats-panel">${statHtml}</div></div>
  </section>

  <section class="section" id="featured">
    <div class="container">
      ${sectionHeadSplit('精选作品', '特色项目', '我设计、制造并交付生产的部分产品。', { label: '查看所有项目', href: 'projects/index.html' })}
      <div class="featured-grid">${featuredHtml}</div>
    </div>
  </section>

  <section class="section section-muted store-home" id="store">
    <div class="container">
      ${sectionHeadCenter('店铺', '精选商品', '源代码、工具和服务。支持 USDT 支付。')}
      <div class="store-home-desktop">
        <div class="store-home-marquee"><div class="store-home-track">${storeTrack}${storeTrack}</div></div>
      </div>
      <div class="store-home-mobile">
        <div class="store-home-marquee"><div class="store-home-track">${storeRowA}${storeRowA}</div></div>
        <div class="store-home-marquee"><div class="store-home-track">${storeRowB}${storeRowB}</div></div>
      </div>
      <div class="store-home-more">
        <a class="btn btn-secondary" href="${p}store/index.html">查看所有产品${icon('arrow-right', 20)}</a>
      </div>
    </div>
  </section>

  <section class="section" id="services">
    <div class="container service-split">
      <div class="split-head" data-reveal>
        <p class="eyebrow">服务</p>
        <h2>我能为你做什么</h2>
      </div>
      <div class="service-list">${servicesHtml}</div>
    </div>
  </section>

  <section class="section section-muted" id="about">
    <div class="container">
      ${sectionHeadCenter('关于', '关于我')}
      <div class="about-grid">
        <div class="about-main" data-reveal>
          <div class="about-profile">
            <img src="assets/avatar.jpg" alt="矮子技术" width="52" height="52">
            <div>
              <h3>${site.name}</h3>
              <p>${site.title}</p>
              <p class="profile-loc">${icon('map-pin', 13)}${site.location}</p>
            </div>
          </div>
          ${about.map((t) => `<p>${t}</p>`).join('')}
          <div class="about-socials">${aboutSocials}</div>
        </div>
        <div class="about-side" data-reveal>
          <p class="mini-title">经验</p>
          <ol class="timeline">${experienceHtml}</ol>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="process">
    <div class="container">
      ${sectionHeadCenter('流程', '我们如何合作')}
      <div class="step-grid">${stepsHtml}</div>
    </div>
  </section>

  <section class="section skills-section" id="skills">
    <div class="container">
      ${sectionHeadCenter('技术栈', '技能', '我在后端、前端和基础设施方面使用的技术。')}
    </div>
    <div class="skills-marquees">
      ${skillMarquee(skills.slice(0, 14))}
      ${skillMarquee(skills.slice(14), 'is-reverse')}
    </div>
  </section>

  <section class="section section-muted" id="testimonials">
    <div class="container">
      ${sectionHeadCenter('用户评价', '客户评价')}
      <div class="quote-grid">
        ${testimonialsHtml}
        <div class="quote-stack">${smallQuotes}</div>
      </div>
    </div>
  </section>

  <section class="section" id="pricing">
    <div class="container">
      ${sectionHeadCenter('定价', '简单透明的定价')}
      <div class="pricing-grid">${pricingHtml}</div>
    </div>
  </section>

  <section class="section" id="blog">
    <div class="container">
      ${sectionHead('博客', '最新文章', null, { label: '查看全部文章', href: 'blog/index.html' })}
      <div class="post-list">${postsHtml}</div>
    </div>
  </section>

  <section class="section" id="faq">
    <div class="container faq-layout">
      <div class="faq-side" data-reveal>
        <p class="eyebrow">常见问题</p>
        <h2>常见问题解答</h2>
        <a class="btn btn-secondary" href="contact/index.html">联系我${icon('arrow-right', 20)}</a>
      </div>
      <div class="faq-list">${faqHtml}</div>
    </div>
  </section>

  ${ctaSection(p)}`;

  return layout({
    title: `${site.name} — ${site.title}`,
    description: site.bio,
    p,
    active: 'home',
    page: 'home',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

function projectFilters() {
  const cats = [
    { label: '全部', value: 'all', count: projects.length },
    ...Array.from(new Set(projects.map((x) => x.category))).map((c) => ({
      label: c,
      value: c,
      count: projects.filter((x) => x.category === c).length,
    })),
  ];
  const tags = Array.from(new Set(projects.flatMap((x) => x.tags))).sort((a, b) => {
    const ca = projects.filter((x) => x.tags.includes(a)).length;
    const cb = projects.filter((x) => x.tags.includes(b)).length;
    return cb - ca || a.localeCompare(b);
  });
  return `<div class="filters">
    <div class="filter-row filter-row-cats" data-filter-group="category">
      ${cats.map((c, i) => `<button class="filter-chip${i === 0 ? ' is-active' : ''}" type="button" data-filter="category" data-value="${esc(c.value)}">${esc(c.label)} <span class="filter-count">${c.count}</span></button>`).join('')}
    </div>
    <div class="filter-row filter-row-tags" data-filter-group="tag">
      <span class="filter-icon" aria-hidden="true">${icon('filter', 14)}</span>
      ${tags.map((t) => `<button class="filter-chip" type="button" data-filter="tag" data-value="${esc(t)}">${esc(t)}</button>`).join('')}
    </div>
  </div>`;
}

function buildProjectsIndex() {
  const p = '../';
  const body = `
  ${pageHero('项目', '我为生产环境构建的产品和系统。', '精选作品')}
  <section class="section section-top-tight projects-index">
    <div class="container">
      ${projectFilters()}
      <div class="project-grid" id="project-grid">${projects.map((x) => projectCard(x, p, { hideArrow: true, iconSize: 32 })).join('')}</div>
      <p class="empty-state" id="project-empty" hidden>没有符合条件的项目。</p>
    </div>
  </section>`;
  return layout({
    title: `项目 · ${site.name}`,
    description: '我为生产环境构建的产品和系统。',
    p,
    active: 'projects',
    page: 'projects',
    body,
  });
}

function buildProjectDetail(proj) {
  const p = '../../';
  const idx = projects.findIndex((x) => x.slug === proj.slug);
  const prev = idx > 0 ? projects[idx - 1] : null;
  const next = idx < projects.length - 1 ? projects[idx + 1] : null;
  const related = projects.filter((x) => x.slug !== proj.slug).slice(0, 2);
  const { html } = mdToHtml(proj.content);

  const pager = `<div class="pager-grid">
    ${prev ? `<a class="pager-card" href="${p}projects/${prev.slug}/index.html">
      <span class="pager-label">${icon('arrow-left', 16)} 上一页</span>
      <strong>${esc(prev.name)}</strong>
      <span class="pager-summary">${esc(prev.summary)}</span>
    </a>` : '<span class="pager-placeholder"></span>'}
    ${next ? `<a class="pager-card pager-next" href="${p}projects/${next.slug}/index.html">
      <span class="pager-label">下一页 ${icon('arrow-right', 16)}</span>
      <strong>${esc(next.name)}</strong>
      <span class="pager-summary">${esc(next.summary)}</span>
    </a>` : '<span class="pager-placeholder"></span>'}
  </div>`;

  const relatedHtml = related.map((x) => projectCard(x, p, { compact: true, hideArrow: true })).join('');

  const body = `
  <section class="project-detail">
    <div class="container-narrow">
      <a class="back-link" href="${p}projects/index.html">${icon('arrow-left', 14)} 项目</a>
      <header class="detail-hero">
        <div class="detail-badges">
          <span class="tag-category">${esc(proj.category)}</span>
          <span class="tag-year">${proj.year}</span>
        </div>
        <h1>${esc(proj.name)}</h1>
        <p class="page-desc">${esc(proj.summary)}</p>
        <div class="project-actions">
          ${proj.demo ? `<a class="btn btn-primary" href="${proj.demo}" target="_blank" rel="noopener">${icon('external', 16)}在线演示</a>` : ''}
          <a class="btn btn-secondary" href="${p}docs/${proj.slug}/index.html">${icon('file', 16)}文档</a>
        </div>
        <ul class="project-tags">${proj.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </header>
      <article class="prose project-prose">${html}</article>
      ${pager}
      <section class="related">
        <h2>相关项目</h2>
        <div class="related-grid">${relatedHtml}</div>
      </section>
    </div>
  </section>`;
  return layout({
    title: `${proj.name} · 项目 · ${site.name}`,
    description: proj.summary,
    p,
    active: 'projects',
    page: 'project',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* Docs                                                                */
/* ------------------------------------------------------------------ */

function loadDocs(slug) {
  const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, `docs-${slug}.json`), 'utf8'));
  return (raw.data || []).map((g) => ({
    title: g.title,
    pages: (g.pages || []).map((pg) => {
      const { html, toc } = mdToHtml(pg.content || '');
      return {
        slug: pg.slug,
        title: pg.title,
        description: pg.description || '',
        html,
        toc,
        plain: PLAIN(pg.content || ''),
      };
    }),
  }));
}

const docsSlugs = ['multi-vendor-mall', 'crypto-exchange', 'order-task-platform'];

function docsNav(groups, activeSlug) {
  let num = 0;
  return groups.map((g) => `<div class="docs-nav-group">
    <p class="docs-nav-title"><span>/</span>${esc(g.title)}</p>
    ${g.pages.map((pg) => {
      num += 1;
      const n = String(num).padStart(2, '0');
      return `<a class="docs-nav-link${pg.slug === activeSlug ? ' is-active' : ''}" href="#${pg.slug}" data-doc-link="${pg.slug}"><span class="docs-nav-num">${n}</span><span>${esc(pg.title)}</span></a>`;
    }).join('')}
  </div>`).join('');
}

function tocHtml(toc) {
  if (!toc.length) return '<p class="toc-empty">暂无小节目录</p>';
  return `<ul class="toc-list">${toc.map((t) => `<li class="toc-level-${t.level}"><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ul>`;
}

function buildDocsIndex() {
  const p = '../';
  const cards = docsSlugs.map((slug) => {
    const proj = projects.find((x) => x.slug === slug);
    return `<a class="docs-card" href="${p}docs/${slug}/index.html" data-reveal>
      <span class="docs-card-icon">${icon(proj.icon, 24)}</span>
      <strong>${esc(proj.name)}</strong>
      <span class="docs-card-summary">${esc(proj.summary)}</span>
    </a>`;
  }).join('');

  const body = `
  ${pageHero('文档', '每款产品均提供使用指南和参考资料。')}
  <section class="section section-top-tight">
    <div class="container">
      <div class="docs-cards">${cards}</div>
    </div>
  </section>`;
  return layout({
    title: `文档 · ${site.name}`,
    description: '每款产品的架构、部署与更新记录。',
    p,
    active: 'docs',
    page: 'docs-index',
    body,
  });
}

function buildDocsPage(proj) {
  const p = '../../';
  const groups = loadDocs(proj.slug);
  const pages = groups.flatMap((g) => g.pages.map((pg) => ({ ...pg, group: g.title })));
  const initial = pages[0];

  const data = {
    project: { slug: proj.slug, name: proj.name },
    groups: groups.map((g) => ({
      title: g.title,
      pages: g.pages.map((pg) => ({
        slug: pg.slug,
        title: pg.title,
        description: pg.description,
        html: pg.html,
        toc: pg.toc,
      })),
    })),
  };

  const body = `
  <div class="container docs-layout">
    <aside class="docs-sidebar">
      <button class="docs-nav-toggle" type="button" aria-expanded="false">
        <span>文档目录</span>${icon('chevron', 16)}
      </button>
      <div class="docs-nav-body">
        <a class="docs-back" href="${p}docs/index.html">${icon('arrow-left', 14)} 所有文档</a>
        <div class="docs-project-title">${esc(proj.name)}</div>
        <nav class="docs-nav" aria-label="文档目录">${docsNav(groups, initial.slug)}</nav>
      </div>
    </aside>
    <div class="docs-main">
      <article class="doc-article prose" id="doc-article">
        <h1>${esc(initial.title)}</h1>
        ${initial.description ? `<p class="doc-desc">${esc(initial.description)}</p>` : ''}
        ${initial.html}
      </article>
      <nav class="doc-pager" id="doc-pager" aria-label="文档翻页"></nav>
    </div>
    <aside class="docs-toc">
      <p class="toc-title"><span>/</span>本页内容</p>
      <nav id="doc-toc" aria-label="本页内容">${tocHtml(initial.toc)}</nav>
    </aside>
  </div>`;

  const pageData = JSON.stringify(data).replace(/</g, '\\u003c');

  return layout({
    title: `${initial.title} · ${proj.name} 文档 · ${site.name}`,
    description: proj.summary,
    p,
    active: 'docs',
    page: 'docs',
    body,
    scripts: `<script type="application/json" id="docs-data">${pageData}</script>`,
  });
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

function buildBlogIndex() {
  const p = '../';
  const tags = [
    { label: '全部', value: 'all', count: posts.length },
    ...Array.from(new Set(posts.flatMap((x) => x.tags))).map((t) => ({
      label: t,
      value: t,
      count: posts.filter((x) => x.tags.includes(t)).length,
    })),
  ];
  const body = `
  ${pageHero('博客', '关于构建和运行生产系统的注意事项。')}
  <section class="section section-top-tight">
    <div class="container">
      <div class="filters">
        <div class="filter-row" data-post-filter-group>
          ${tags.map((t, i) => `<button class="filter-chip${i === 0 ? ' is-active' : ''}" type="button" data-post-filter="${esc(t.value)}">${esc(t.label)} <span class="filter-count">${t.count}</span></button>`).join('')}
        </div>
      </div>
      <div class="post-grid" id="post-list">${posts.map((x) => postCard(x, p)).join('')}</div>
      <p class="empty-state" id="post-empty" hidden>没有符合条件的文章。</p>
    </div>
  </section>`;
  return layout({
    title: `博客 · ${site.name}`,
    description: '关于工程实践与产品的思考。',
    p,
    active: 'blog',
    page: 'blog',
    body,
  });
}

function buildPost(post) {
  const p = '../../';
  const idx = posts.findIndex((x) => x.slug === post.slug);
  const prev = posts[idx + 1];
  const next = posts[idx - 1];
  const { html } = mdToHtml(post.content);

  const pagerCard = (item, isNext) => `<a class="pager-card${isNext ? ' pager-next' : ''}" href="${p}blog/${item.slug}/index.html">
      <span class="pager-label">${isNext ? `下一篇 ${icon('arrow-right', 14)}` : `${icon('arrow-left', 14)} 上一篇`}</span>
      <strong>${esc(item.title)}</strong>
      <span class="pager-summary">${esc(item.summary)}</span>
    </a>`;
  const pager = prev || next
    ? `<div class="pager-grid">${prev ? pagerCard(prev, false) : ''}${next ? pagerCard(next, true) : ''}</div>`
    : '';

  const body = `
  <article class="post">
    <div class="container-narrow">
      <a class="back-link" href="${p}blog/index.html">${icon('arrow-left', 14)} 博客</a>
      <header class="post-header">
        <ul class="project-tags">${post.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <h1>${esc(post.title)}</h1>
        <p class="post-summary">${esc(post.summary)}</p>
        <div class="post-meta">
          <span class="meta-item">${icon('calendar', 16)}<span>${esc(post.dateText)}</span></span>
          <span class="meta-item">${icon('clock', 16)}<span>${esc(post.reading)}</span></span>
        </div>
      </header>
      <div class="prose post-prose doc-article">${html}</div>
      <div class="post-share">
        <span class="share-label">分享</span>
        <a class="share-btn" data-share="x" href="#" rel="noopener" aria-label="分享到 X">${brand('x', 15)}</a>
        <a class="share-btn" data-share="linkedin" href="#" rel="noopener" aria-label="分享到 LinkedIn">${brand('linkedin', 15)}</a>
        <button class="share-btn" type="button" data-copy-link>${icon('link', 14)}<span>复制链接</span></button>
      </div>
      ${pager}
    </div>
  </article>`;
  return layout({
    title: `${post.title} · ${site.name}`,
    description: post.summary,
    p,
    active: 'blog',
    page: 'post',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

function buildContact() {
  const p = '../';
  const cards = contacts.map((c) => {
    const inner = c.icon === 'telegram' ? brand('telegram', 20) : c.icon === 'signal' ? brand('signal', 20) : icon('mail', 20);
    const label = c.icon === 'telegram' ? '电报' : c.icon === 'signal' ? '信号' : '电子邮件';
    return `<a class="contact-card" href="${c.url}"${c.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} data-reveal>
      <span class="contact-icon">${inner}</span>
      <strong class="contact-label">${label}</strong>
      <span class="contact-value">${c.value}</span>
    </a>`;
  }).join('');

  const body = `
  ${pageHero('联系我们', '您可以通过以下任何渠道联系我，或者直接发送消息。')}
  <section class="section section-top-tight contact-section">
    <div class="container">
      <div class="contact-layout">
        <div class="contact-side">
          <div class="contact-cards">${cards}</div>
        </div>
        <div class="contact-form-card" data-reveal>
          <h2>发送消息</h2>
          <form class="contact-form" id="contact-form" novalidate>
            <input class="hp-field" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="field">
              <label for="cf-name">姓名<span class="req">*</span></label>
              <input id="cf-name" name="name" type="text" autocomplete="name" maxlength="80" placeholder="你的名字">
              <p class="field-error" data-error-for="name"></p>
            </div>
            <div class="field">
              <label for="cf-email">电子邮件<span class="req">*</span></label>
              <input id="cf-email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="您的电子邮件">
              <p class="field-error" data-error-for="email"></p>
            </div>
            <div class="field">
              <label for="cf-subject">主题</label>
              <input id="cf-subject" name="subject" type="text" maxlength="120" placeholder="这是关于什么的？">
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="cf-type">项目类型</label>
                <select id="cf-type" name="type">
                  <option value="">选择</option>
                  <option value="交易所">交易所</option>
                  <option value="商城">商城</option>
                  <option value="后台系统">后台系统</option>
                  <option value="落地页">落地页</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div class="field">
                <label for="cf-budget">预算</label>
                <select id="cf-budget" name="budget">
                  <option value="">选择</option>
                  <option value="< $5k">&lt; $5k</option>
                  <option value="$5k – $15k">$5k – $15k</option>
                  <option value="$15k – $50k">$15k – $50k</option>
                  <option value="$50k+">$50k+</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="cf-message">消息<span class="req">*</span></label>
              <textarea id="cf-message" name="message" rows="5" maxlength="4000" placeholder="写下您的留言"></textarea>
              <p class="field-error" data-error-for="message"></p>
            </div>
            <div class="field">
              <label for="cf-captcha">验证码<span class="req">*</span></label>
              <div class="captcha-row">
                <input id="cf-captcha" name="captcha" type="text" autocomplete="off" spellcheck="false" maxlength="8" placeholder="请输入验证码" aria-label="验证码">
                <canvas id="captcha-canvas" width="118" height="38" role="img" aria-label="点击刷新验证码" title="点击刷新验证码"></canvas>
              </div>
              <p class="field-error" data-error-for="captcha"></p>
            </div>
            <div class="form-actions">
              <button class="btn btn-primary" type="submit" id="contact-submit">发送消息${icon('send', 15)}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>`;

  return layout({
    title: `联系我们 · ${site.name}`,
    description: '您可以通过以下任何渠道联系我，或者直接发送消息。',
    p,
    active: 'contact',
    page: 'contact',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

const SORT_OPTIONS = [
  ['recommended', '推荐'],
  ['latest', '最新'],
  ['price-asc', '价格：从低到高'],
  ['price-desc', '价格：从高到低'],
  ['sales', '畅销'],
];

function telegramConsultUrl(prod) {
  const tg = contacts.find((c) => c.icon === 'telegram');
  const base = tg ? tg.url : 'https://t.me/aizidage1';
  const text = '您好，我想咨询: ' + prod.title + '\nhttps://laipiaozii.com/store/' + prod.slug;
  return base + '?text=' + encodeURIComponent(text);
}

function storeCard(prod, p, opts = {}) {
  const href = `${p}store/${prod.slug}/index.html`;
  const search = [prod.title, prod.desc, prod.tag, prod.badge, ...prod.tags].join(' ');
  return `<a class="store-card${opts.small ? ' store-card-sm' : ''}" href="${href}" data-category="${esc(prod.category)}" data-price-value="${prod.price}" data-sold="${prod.sold || 0}" data-search="${esc(search)}">
    <span class="store-media" aria-hidden="true"><span class="store-media-tile">${icon('package', 32)}</span></span>
    <span class="store-card-body">
      <span class="store-card-meta">
        <span class="store-badge">${icon(prod.badge === '自动发货' ? 'bolt' : 'handshake', 12)}<span>${esc(prod.badge)}</span></span>
        <span class="store-cat">/ ${esc(prod.tag)}</span>
      </span>
      <span class="store-card-title">${esc(prod.title)}</span>
      <span class="store-card-desc">${esc(prod.desc)}</span>
      <span class="store-card-foot">
        <span class="store-price-row">
          <span class="store-price">${prod.price}</span><span class="store-currency">USDT</span>${prod.oldPrice ? `<span class="store-old">${prod.oldPrice}</span>` : ''}
        </span>
        <span class="store-arrow">${icon('arrow-up-right', 20)}</span>
      </span>
    </span>
  </a>`;
}

function storeFilters(active) {
  return storeCategories.map((c) => `<a class="store-chip${c.key === active ? ' is-active' : ''}" href="?${c.key === 'all' ? '' : `category=${c.key}`}" data-store-filter="${c.key}">${c.key === 'all' ? '' : icon(c.icon, 16)}${esc(c.label)} <span class="store-chip-count">${c.count}</span></a>`).join('');
}

function storePager(totalPages) {
  return `<nav class="store-pager" aria-label="分页">
    <div class="store-pager-desktop">
      <button class="pager-btn" type="button" data-page-first aria-label="第一页">${icon('chevrons-left', 20)}</button>
      <button class="pager-btn" type="button" data-page-prev aria-label="上一页">${icon('chevron-left', 20)}</button>
      <span class="pager-nums" data-pager-nums></span>
      <button class="pager-btn" type="button" data-page-next aria-label="下一页">${icon('chevron-right', 20)}</button>
      <button class="pager-btn" type="button" data-page-last aria-label="最后一页">${icon('chevrons-right', 20)}</button>
      <form class="pager-jump" data-pager-jump>
        <input type="text" inputmode="numeric" maxlength="3" placeholder="1" aria-label="页">
        <span>/ <span data-page-total>${totalPages}</span></span>
        <button type="submit">跳转</button>
      </form>
    </div>
    <div class="store-pager-mobile">
      <button class="pager-btn pager-text" type="button" data-page-prev>${icon('chevron-left', 20)}<span>上一页</span></button>
      <span class="pager-jump-mobile"><input type="text" inputmode="numeric" maxlength="3" aria-label="页" value="1"><span>/ <span data-page-total>${totalPages}</span></span></span>
      <button class="pager-btn pager-text" type="button" data-page-next><span>下一页</span>${icon('chevron-right', 20)}</button>
    </div>
  </nav>`;
}

function buildStoreIndex() {
  const p = '../';
  const perPage = 16;
  const totalPages = Math.ceil(storeProducts.length / perPage);
  const body = `
  <section class="store-index">
    <div class="container">
      <div class="store-hero">
        <h1>店铺</h1>
        <p>源代码、工具和服务。支持 USDT 支付。</p>
      </div>
      <div class="store-toolbar">
        <div class="store-search">
          ${icon('search', 20)}
          <input id="store-search" type="search" placeholder="搜索产品" autocomplete="off" maxlength="50" aria-label="搜索产品">
        </div>
        <div class="store-sort" data-store-sort>
          <button class="store-sort-btn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="排序">
            <span class="store-sort-icon">${icon('arrow-up-down', 20)}</span>
            <span class="store-sort-value" data-sort-value>推荐</span>
            <span class="store-sort-chevron">${icon('chevron', 20)}</span>
          </button>
          <div class="store-sort-menu" role="listbox" hidden>
            ${SORT_OPTIONS.map(([val, label], i) => `<button class="store-sort-option${i === 0 ? ' is-active' : ''}" type="button" role="option" aria-selected="${i === 0}" data-sort="${val}">${icon('check', 14)}<span>${label}</span></button>`).join('')}
          </div>
        </div>
      </div>
      <div class="store-chips">${storeFilters('all')}</div>
      <div class="store-grid" id="store-grid">${storeProducts.map((x) => storeCard(x, p)).join('')}</div>
      <p class="store-empty" id="store-empty" hidden>没有找到匹配的产品。</p>
      ${storePager(totalPages)}
      <section class="store-orders">
        <div class="store-orders-head">
          <p>/ 我的订单</p>
          <a href="${p}store/lookup/index.html">${icon('search', 16)}找回订单</a>
        </div>
        <p class="store-orders-hint">订单链接丢了？用订单号和下单时填写的联系方式找回。</p>
      </section>
    </div>
  </section>`;
  return layout({
    title: `店铺 · ${site.name}`,
    description: '源代码、工具和服务。支持 USDT 支付。',
    p,
    active: 'store',
    page: 'store',
    body,
  });
}

function checkoutDialog(p) {
  return `<div class="checkout" id="checkout" hidden>
  <div class="checkout-backdrop" data-checkout-close></div>
  <div class="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
    <div class="checkout-head">
      <div>
        <h2 id="checkout-title">结算</h2>
        <p data-checkout-product></p>
      </div>
      <button class="checkout-close" type="button" aria-label="关闭" data-checkout-close>${icon('close', 20)}</button>
    </div>
    <div class="checkout-body">
      <form class="checkout-form" id="checkout-form" novalidate>
        <input class="hp-field" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="checkout-section">
          <p class="checkout-label">支付网络</p>
          <div class="checkout-pay">
            <button class="pay-option is-active" type="button"><span class="pay-radio"><i></i></span><span class="pay-name">USDT-TRC20</span><span class="pay-net">Tron</span></button>
          </div>
        </div>
        <div class="field">
          <label for="checkout-contact">电子邮件或 Telegram<span class="req">*</span></label>
          <p class="field-hint">用于接收订单和交付信息</p>
          <input id="checkout-contact" name="contact" type="text" autocomplete="off" maxlength="200" placeholder="you@example.com / @username">
          <p class="field-error" data-error-for="contact"></p>
        </div>
        <div class="field">
          <label for="checkout-note">备注（可选）</label>
          <textarea id="checkout-note" name="note" rows="3" maxlength="1000"></textarea>
        </div>
        <div class="checkout-coupon">
          <button class="coupon-toggle" type="button" data-coupon-toggle>${icon('tag', 16)}有优惠码？</button>
          <div class="coupon-row" hidden>
            <input class="coupon-input" type="text" maxlength="40" placeholder="优惠码" aria-label="优惠码">
            <button class="btn btn-secondary" type="button" data-coupon-apply>应用</button>
          </div>
        </div>
        <div class="checkout-foot">
          <div>
            <p class="checkout-total-label">合计</p>
            <p class="checkout-total"><span data-checkout-price>0.00</span> <span class="store-currency">USDT</span></p>
          </div>
          <button class="btn btn-primary check-pay" type="submit">继续付款${icon('arrow-right', 20)}</button>
        </div>
      </form>
      <div class="checkout-success" hidden>
        <span class="checkout-success-icon">${icon('circle-check', 28)}</span>
        <h3>订单已创建</h3>
        <p>订单号 <strong data-order-id></strong></p>
        <p>付款信息将发送至 <strong data-order-contact></strong></p>
        <div class="checkout-payinfo">
          <p class="checkout-label">收款地址（USDT-TRC20）</p>
          <div class="pay-address"><code>${PAYMENT_ADDRESS}</code><button class="pay-copy" type="button" data-copy-address>复制</button></div>
          <p class="checkout-paynote">请只用此网络转入准确金额，转账后几分钟内自动确认。</p>
        </div>
        <a class="btn btn-primary btn-block" href="${p}store/lookup/index.html">找回订单</a>
        <button class="btn btn-secondary btn-block" type="button" data-checkout-close>关闭</button>
      </div>
    </div>
  </div>
</div>`;
}

function buildStoreDetail(prod) {
  const p = '../../';
  const related = storeProducts.filter((x) => x.category === prod.category && x.slug !== prod.slug).slice(0, 4);
  const sectionsHtml = prod.sections.map((sec) => `<h2>${esc(sec.title)}</h2>` +
    (sec.type === 'list'
      ? `<ul>${sec.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
      : `<p>${esc(sec.text)}</p>`)).join('');
  const demoHtml = prod.demo
    ? `<h2>Demo</h2>${prod.slug === 'demo-nft-market' ? '<p>Demo product for pagination.</p>' : ''}`
    : '';
  const perks = `<li>${icon('bolt', 16)}<span>${esc(prod.deliveryHint)}</span></li>
    <li>${icon('shield', 16)}<span>无需注册账户，使用 USDT 支付</span></li>
    ${prod.sold ? `<li>${icon('box', 16)}<span>销量 ${prod.sold}</span></li>` : ''}`;

  const body = `
  <section class="store-detail">
    <div class="container">
      <a class="back-link store-back" href="${p}store/index.html">${icon('arrow-left', 20)}店铺</a>
      <div class="store-layout">
        <article class="store-main">
          <ul class="store-tags">${prod.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <h1>${esc(prod.title)}</h1>
          <p class="store-desc">${esc(prod.desc)}</p>
          <div class="store-cover" aria-hidden="true"><span class="store-media-tile">${icon('package', 32)}</span></div>
          <div class="store-prose prose">${sectionsHtml}${demoHtml}</div>
        </article>
        <aside class="store-aside">
          <div class="store-panel">
            <p class="store-panel-label">/ 价格</p>
            <div class="store-panel-price">
              <span class="store-panel-amount">${prod.price}</span>
              <span class="store-currency">USDT</span>
              ${prod.oldPrice ? `<span class="store-old">${prod.oldPrice}</span>` : ''}
            </div>
            <ul class="store-perks">${perks}</ul>
            <button class="btn btn-primary store-buy" type="button" data-buy data-product="${esc(prod.slug)}" data-title="${esc(prod.title)}" data-price="${prod.price}">${icon('bag', 20)}立即购买</button>
            <a class="btn btn-secondary store-consult" href="${esc(telegramConsultUrl(prod))}" target="_blank" rel="noopener noreferrer">${brand('telegram', 20)}购买前咨询</a>
            <div class="store-pay"><span>USDT-TRC20</span></div>
          </div>
        </aside>
      </div>
      <section class="store-related">
        <div class="store-related-head">
          <h2>您可能也喜欢</h2>
          <a href="${p}store/index.html">查看全部${icon('arrow-right', 20)}</a>
        </div>
        <div class="store-related-grid">${related.map((x) => storeCard(x, p, { small: true })).join('')}</div>
      </section>
    </div>
  </section>
  ${checkoutDialog(p)}`;
  return layout({
    title: `${prod.title} · 店铺 · ${site.name}`,
    description: prod.desc,
    p,
    active: 'store',
    page: 'store-detail',
    body,
  });
}

function buildStoreLookup() {
  const p = '../../';
  const body = `
  <section class="store-lookup">
    <div class="container">
      <div class="lookup-inner">
        <a class="back-link store-back" href="${p}store/index.html">${icon('arrow-left', 20)}店铺</a>
        <h1>找回订单</h1>
        <p class="lookup-desc">订单链接丢了？用订单号和下单时填写的联系方式找回。</p>
        <form class="lookup-form" id="lookup-form" novalidate>
          <div class="field">
            <label for="lookup-order">订单号<span class="req">*</span></label>
            <input id="lookup-order" name="order" type="text" autocomplete="off" maxlength="40" placeholder="SP2612121200001234" class="mono-input">
            <p class="field-error" data-error-for="order"></p>
          </div>
          <div class="field">
            <label for="lookup-contact">电子邮件或 Telegram<span class="req">*</span></label>
            <p class="field-hint">下单时填写的邮箱或 Telegram</p>
            <input id="lookup-contact" name="contact" type="text" autocomplete="off" maxlength="200" placeholder="you@example.com / @username">
            <p class="field-error" data-error-for="contact"></p>
          </div>
          <button class="btn btn-primary btn-block" type="submit">${icon('search', 20)}找回订单</button>
        </form>
        <div class="lookup-result" id="lookup-result" hidden></div>
      </div>
    </div>
  </section>`;
  return layout({
    title: `找回订单 · 店铺 · ${site.name}`,
    description: '订单链接丢了？用订单号和下单时填写的联系方式找回。',
    p,
    active: 'store',
    page: 'store-lookup',
    body,
  });
}

/* ------------------------------------------------------------------ */
/* 404 + search index                                                  */
/* ------------------------------------------------------------------ */

function build404() {
  const p = '';
  const body = `<section class="notfound">
    <span class="notfound-glow" aria-hidden="true"></span>
    <div class="container">
      <div class="notfound-inner">
        <p class="eyebrow">404</p>
        <h1>页面未找到</h1>
        <p class="page-desc">您要查找的页面不存在或已被移动。</p>
        <div class="notfound-actions">
          <a class="btn btn-primary" href="index.html">${icon('home', 20)}返回首页</a>
          <a class="btn btn-secondary" href="projects/index.html">${icon('grid', 20)}项目</a>
        </div>
      </div>
    </div>
  </section>`;
  return layout({
    title: `页面未找到 · ${site.name}`,
    description: '页面未找到。',
    p,
    active: '',
    page: '404',
    body,
  });
}

function buildSearchIndex() {
  const items = [
    { type: '页面', title: '首页', description: site.bio, url: 'index.html', icon: 'dashboard' },
    { type: '页面', title: '项目', description: '我为生产环境构建的产品和系统。', url: 'projects/index.html', icon: 'dashboard' },
    { type: '页面', title: '文档', description: '每款产品均提供使用指南和参考资料。', url: 'docs/index.html', icon: 'file' },
    { type: '页面', title: '店铺', description: '源代码、工具和服务。支持 USDT 支付。', url: 'store/index.html', icon: 'store' },
    { type: '页面', title: '找回订单', description: '订单链接丢了？用订单号和下单时填写的联系方式找回。', url: 'store/lookup/index.html', icon: 'store' },
    { type: '页面', title: '博客', description: '关于构建和运行生产系统的注意事项。', url: 'blog/index.html', icon: 'file' },
    { type: '页面', title: '联系我们', description: '通过 Telegram、Signal 或邮件联系，或者直接发送消息。', url: 'contact/index.html', icon: 'mail' },
  ];
  projects.forEach((x) => items.push({
    type: '项目', title: x.name, description: x.summary, url: `projects/${x.slug}/index.html`, icon: x.icon,
  }));
  posts.forEach((x) => items.push({
    type: '文章', title: x.title, description: x.summary, url: `blog/${x.slug}/index.html`, icon: 'file',
  }));
  storeProducts.forEach((x) => items.push({
    type: '产品', title: x.title, description: x.desc, url: `store/${x.slug}/index.html`, icon: 'store',
    keywords: [x.tag, ...x.tags, x.badge].join(' '),
  }));
  docsSlugs.forEach((slug) => {
    const proj = projects.find((x) => x.slug === slug);
    loadDocs(slug).forEach((g) => g.pages.forEach((pg) => items.push({
      type: '文档',
      title: `${pg.title} · ${proj.name}`,
      description: pg.description,
      url: `docs/${slug}/index.html#${pg.slug}`,
      icon: proj.icon,
      keywords: pg.plain.slice(0, 240),
    })));
  });
  return 'window.SITE_SEARCH = ' + JSON.stringify(items).replace(/</g, '\\u003c') + ';\n';
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

let pageCount = 0;

function writePage(relDir, html) {
  const dir = path.join(ROOT, relDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  pageCount += 1;
}

fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });

writePage('.', buildHome());
writePage('projects', buildProjectsIndex());
projects.forEach((proj) => writePage(path.join('projects', proj.slug), buildProjectDetail(proj)));
writePage('docs', buildDocsIndex());
docsSlugs.forEach((slug) => {
  const proj = projects.find((x) => x.slug === slug);
  writePage(path.join('docs', slug), buildDocsPage(proj));
});
writePage('blog', buildBlogIndex());
posts.forEach((post) => writePage(path.join('blog', post.slug), buildPost(post)));
writePage('contact', buildContact());
writePage('store', buildStoreIndex());
storeProducts.forEach((prod) => writePage(path.join('store', prod.slug), buildStoreDetail(prod)));
writePage('store/lookup', buildStoreLookup());
fs.writeFileSync(path.join(ROOT, '404.html'), build404());

fs.writeFileSync(path.join(ROOT, 'assets', 'search-index.js'), buildSearchIndex());
fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(ROOT, 'assets', 'style.css'));
fs.copyFileSync(path.join(__dirname, 'client.js'), path.join(ROOT, 'assets', 'app.js'));

console.log('Built', pageCount, 'pages');
