#!/usr/bin/env node
// Sinh wireframe SVG cho Vivu Stay theo tone xanh nhạt (khớp bộ biến "Màu Vivu Stay" trên Figma).
// Chạy từ thư mục vivu-stay:  node docs/wireframes/tao-wireframe.mjs
// Kết quả: các file *.svg và index.html (trang xem nhanh) nằm cùng thư mục với script.
// Kéo file SVG vào Figma: mỗi <g id="..."> thành một layer có tên tiếng Việt.

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = dirname(fileURLToPath(import.meta.url));

// ---------- Bảng màu (giống mục 12.1 của báo cáo) ----------
const C = {
  page: '#E8F0F9',       // Nền/Trang
  surface: '#FFFFFF',    // Nền/Bề mặt
  surface2: '#F3F6FA',   // Nền/Bề mặt phụ
  ink: '#1C1C1E',        // Chữ/Chính, nút hành động chính
  body: '#4B5563',       // Chữ/Thân
  muted: '#5F6B7A',      // Chữ/Phụ
  white: '#FFFFFF',
  onDark: '#B8C0CC',     // Chữ/Trên nền tối
  line: '#DDE3EA',       // Viền/Mặc định
  accent: '#4A78AD',     // Nhấn/Chính
  accentText: '#3A6496', // Nhấn/Chữ — chữ màu nhấn trên nền sáng
  accentSoft: '#DCE8F5', // Nhấn/Nhạt
  img: '#DCE4EE',        // Ảnh/Nền
  imgLine: '#BCC8D6',    // Ảnh/Nét
  sk: '#E4EAF1',         // Skeleton/Nền
  success: '#187549', successSoft: '#E3F3EA',
  danger: '#B83232', dangerSoft: '#FBE9E9',
  overlay: '#0F172A',
};
const FONT = "'Be Vietnam Pro', Inter, Arial, sans-serif";

// ---------- Hàm vẽ cơ bản ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v);
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => ` ${k}="${n(v)}"`).join('');
const tw = (s, size, w = 400) => String(s).length * size * (w >= 600 ? 0.6 : 0.56);
const rect = (x, y, w, h, o = {}) => `<rect${attrs({ id: o.id && esc(o.id), x, y, width: w, height: h, rx: o.r, fill: o.fill ?? 'none', stroke: o.stroke, 'stroke-width': o.stroke ? (o.sw ?? 1) : undefined, 'stroke-dasharray': o.dash, opacity: o.op })}/>`;
const circ = (cx, cy, r, o = {}) => `<circle${attrs({ id: o.id && esc(o.id), cx, cy, r, fill: o.fill ?? 'none', stroke: o.stroke, 'stroke-width': o.stroke ? (o.sw ?? 1) : undefined })}/>`;
const ln = (x1, y1, x2, y2, c = C.line, sw = 1, dash) => `<line${attrs({ x1, y1, x2, y2, stroke: c, 'stroke-width': sw, 'stroke-dasharray': dash })}/>`;
const tx = (x, y, s, o = {}) => `<text${attrs({ id: o.id && esc(o.id), x, y, 'font-size': o.size ?? 14, 'font-weight': o.w ?? 400, fill: o.fill ?? C.ink, 'text-anchor': o.anchor, 'text-decoration': o.deco })}>${esc(s)}</text>`;
const g = (id, ...kids) => `<g id="${esc(id)}">${kids.flat().join('')}</g>`;

function wrap(s, w, size) {
  const max = Math.floor(w / (size * 0.54));
  const lines = []; let cur = '';
  for (const word of s.split(' ')) {
    if ((cur + ' ' + word).trim().length > max) { lines.push(cur.trim()); cur = word; } else cur += ' ' + word;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}
function para(x, y, s, w, o = {}) {
  const size = o.size ?? 15, lh = o.lh ?? Math.round(size * 1.6);
  const lines = wrap(s, w, size);
  return [g(o.id ?? 'Đoạn văn', lines.map((l, i) => tx(x, y + size + i * lh, l, { size, fill: o.fill ?? C.body, w: o.w, anchor: o.anchor }))), lines.length * lh];
}

// ---------- Icon (vẽ lại theo nét Lucide, 24×24) ----------
const ICON = {
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevRight: '<path d="m9 18 6-6-6-6"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
  back: '<path d="m12 19-7-7 7-7M19 12H5"/>',
  pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  map: '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3ZM9 3v15M15 6v15"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  wifi: '<path d="M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.86a10 10 0 0 1 14 0M8.5 16.43a5 5 0 0 1 7 0"/>',
  wifiOff: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76M2 2l20 20"/>',
  parking: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  pool: '<path d="M2 12c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M8 9V4M16 9V4"/>',
  gym: '<path d="M6 5v14M18 5v14M3 8v8M21 8v8M6 12h12"/>',
  coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4ZM6 2v2M10 2v2M14 2v2"/>',
  snow: '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10ZM2 21c0-3 1.9-5.4 5.1-6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusCircle: '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
  minusCircle: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
  more: '<circle cx="5" cy="12" r="1.5" fill="CUR"/><circle cx="12" cy="12" r="1.5" fill="CUR"/><circle cx="19" cy="12" r="1.5" fill="CUR"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  chart: '<path d="M3 3v18h18M7 16v-4M12 16V8M17 16v-7"/>',
  sort: '<path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16"/>',
  filter: '<path d="M3 6h18M7 12h10M10 18h4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
};
const icon = (name, x, y, s = 20, c = C.ink, o = {}) =>
  `<g id="Icon ${name}" transform="translate(${n(x)} ${n(y)}) scale(${n(s / 24)})" fill="${o.fill ? c : 'none'}" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name].replaceAll('CUR', c)}</g>`;

// ---------- Thành phần dùng chung ----------
function img(x, y, w, h, o = {}) {
  const r = o.r ?? 0, d = r * 0.3;
  const shape = o.top
    ? `<path d="M${n(x)} ${n(y + h)}V${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}H${n(x + w - r)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}V${n(y + h)}Z" fill="${C.img}"/>`
    : rect(x, y, w, h, { r, fill: C.img });
  return g(o.id ?? 'Ảnh', shape, ln(x + d, y + d, x + w - d, y + h - (o.top ? 0 : d), C.imgLine), ln(x + w - d, y + d, x + d, y + h - (o.top ? 0 : d), C.imgLine));
}
const card = (x, y, w, h, o = {}) => rect(x, y, w, h, { r: o.r ?? 16, fill: o.fill ?? C.surface, stroke: o.stroke ?? C.line, id: o.id });
const divider = (x, y, w) => ln(x, y, x + w, y, C.line);
const initials = (name) => name.split(' ').slice(-2).map((s) => s[0]).join('').toUpperCase();
const avatar = (cx, cy, r, name) => g('Ảnh đại diện', circ(cx, cy, r, { fill: C.accentSoft }), tx(cx, cy + r * 0.32, initials(name), { size: r * 0.8, w: 700, fill: C.accentText, anchor: 'middle' }));

const BTN = {
  dark: { fill: C.ink, text: C.white },
  accent: { fill: C.accent, text: C.white },
  outline: { fill: C.surface, stroke: C.ink, text: C.ink },
  soft: { fill: C.surface, stroke: C.line, text: C.ink },
  danger: { fill: C.danger, text: C.white },
  dangerOutline: { fill: C.surface, stroke: C.danger, text: C.danger },
  disabled: { fill: C.sk, text: C.muted },
};
const btnW = (label, o = {}) => o.w ?? Math.round(tw(label, o.size ?? 15, 600) + 2 * (o.pad ?? 22) + (o.icon ? 26 : 0));
function btn(x, y, label, o = {}) {
  const k = BTN[o.kind ?? 'dark'], h = o.h ?? 44, size = o.size ?? 15, w = btnW(label, o);
  if (o.right) x -= w;
  const parts = [rect(x, y, w, h, { r: h / 2, fill: k.fill, stroke: k.stroke, sw: 1.5 })];
  if (o.icon) {
    const cw = tw(label, size, 600) + 26, sx = x + (w - cw) / 2;
    parts.push(icon(o.icon, sx, y + h / 2 - 9, 18, k.text), tx(sx + 26, y + h / 2 + size * 0.35, label, { size, w: 600, fill: k.text }));
  } else parts.push(tx(x + w / 2, y + h / 2 + size * 0.35, label, { size, w: 600, fill: k.text, anchor: 'middle' }));
  return g('Nút ' + label, parts);
}
const link = (x, y, label, o = {}) => tx(x, y, label, { size: o.size ?? 14, w: 600, fill: o.fill ?? C.accentText, anchor: o.anchor, id: 'Liên kết ' + label });

function field(x, y, w, label, value, o = {}) {
  const parts = []; let yy = y;
  if (label) { parts.push(tx(x, yy + 14, label, { size: 13, w: 600, fill: C.body })); yy += 22; }
  const err = !!o.error, h = o.h ?? 46;
  parts.push(rect(x, yy, w, h, { r: 12, fill: o.disabled ? C.surface2 : C.surface, stroke: err ? C.danger : C.line, sw: err ? 1.5 : 1 }));
  let tx0 = x + 14;
  if (o.iconL) { parts.push(icon(o.iconL, x + 14, yy + h / 2 - 9, 18, C.muted)); tx0 += 28; }
  parts.push(tx(tx0, o.multi ? yy + 28 : yy + h / 2 + 5, value, { size: 15, fill: o.ph || o.disabled ? C.muted : C.ink }));
  if (o.iconR) parts.push(icon(o.iconR, x + w - 32, yy + h / 2 - 9, 18, C.muted));
  if (o.counter) parts.push(tx(x + w - 14, yy + h - 12, o.counter, { size: 12, fill: C.muted, anchor: 'end' }));
  yy += h;
  if (err) { parts.push(icon('alert', x, yy + 7, 14, C.danger), tx(x + 20, yy + 19, o.error, { size: 12.5, fill: C.danger })); yy += 26; }
  else if (o.hint) { parts.push(tx(x, yy + 19, o.hint, { size: 12.5, fill: C.muted })); yy += 26; }
  return [g('Ô nhập ' + (label || value), parts), yy - y];
}
function checkbox(x, y, label, checked, o = {}) {
  const box = checked
    ? [rect(x, y, 18, 18, { r: 4, fill: C.accent }), icon('check', x + 2, y + 2, 14, C.white)]
    : [rect(x, y, 18, 18, { r: 4, fill: C.surface, stroke: C.muted, sw: 1.5 })];
  return g('Ô chọn ' + label, box, tx(x + 28, y + 14, label, { size: o.size ?? 14, fill: o.fill ?? C.body }));
}
function radio(x, y, label, checked) {
  return g('Radio ' + label, circ(x + 9, y + 9, 8.5, { fill: C.surface, stroke: checked ? C.accent : C.muted, sw: 1.5 }), checked ? circ(x + 9, y + 9, 4.5, { fill: C.accent }) : '', tx(x + 28, y + 14, label, { size: 14, fill: C.body }));
}
const score = (x, y, v, big) => g('Ô điểm', rect(x, y, big ? 56 : 40, big ? 44 : 28, { r: big ? 10 : 6, fill: C.accent }), tx(x + (big ? 28 : 20), y + (big ? 29 : 19), v, { size: big ? 20 : 14, w: 700, fill: C.white, anchor: 'middle' }));
const TAG = { accent: [C.accentSoft, C.accentText], success: [C.successSoft, C.success], danger: [C.dangerSoft, C.danger], neutral: [C.surface2, C.body], dark: [C.ink, C.white] };
const tagW = (label, ic) => Math.round(tw(label, 12, 600) + (ic ? 38 : 22));
function tag(x, y, label, kind = 'accent', ic) {
  const [bg, fg] = TAG[kind], w = tagW(label, ic);
  return g('Nhãn ' + label, rect(x, y, w, 24, { r: 12, fill: bg }), ic ? icon(ic, x + 9, y + 5, 14, fg) : '', tx(x + (ic ? 28 : 11), y + 16.5, label, { size: 12, w: 600, fill: fg }));
}
const freeCancel = (x, y, label = 'Huỷ miễn phí') => tag(x, y, label, 'accent', 'check');
const stars = (x, y, k = 4, s = 14) => g('Hạng sao', Array.from({ length: k }, (_, i) => icon('star', x + i * (s + 2), y, s, C.muted, { fill: true })));
const heart = (cx, cy, filled) => g('Nút yêu thích', circ(cx, cy, 16, { fill: C.surface, stroke: C.line }), icon('heart', cx - 8, cy - 8, 16, filled ? C.danger : C.ink, { fill: filled }));
const secTitle = (x, y, t, o = {}) => g('Tiêu đề ' + t, tx(x, y, t, { size: o.size ?? 26, w: 700 }), o.sub ? tx(x, y + (o.size ?? 26) + 4, o.sub, { size: 15, fill: C.body }) : '', o.right ? g('Liên kết ' + o.right[1], tx(o.right[0] - 22, y - 2, o.right[1], { size: 14, w: 600, fill: C.accentText, anchor: 'end' }), icon('chevRight', o.right[0] - 18, y - 16, 18, C.accentText)) : '');
const pageTitle = (x, y, t, sub, size = 32) => g('Tiêu đề trang', tx(x, y, t, { size, w: 800 }), sub ? tx(x, y + 30, sub, { size: 15, fill: C.body }) : '');

function headerD(W, o = {}) {
  const px = W >= 1200 ? 120 : 24, parts = [];
  parts.push(g('Logo', rect(px, 22, 140, 32, { r: 4, stroke: C.ink, sw: 1.5 }), tx(px + 70, 43, 'VIVU STAY', { size: 15, w: 700, anchor: 'middle' })));
  let x = W - px;
  if (o.user) {
    const nw = tw('Minh Anh', 15, 600);
    parts.push(g('Menu tài khoản', icon('chevDown', x - 18, 29, 18), tx(x - 24, 43, 'Minh Anh', { size: 15, w: 600, anchor: 'end' }), avatar(x - 24 - nw - 26, 38, 18, 'Minh Anh')));
    x -= 24 + nw + 50 + 16;
  } else {
    parts.push(btn(x, 18, 'Đăng nhập', { kind: 'dark', h: 40, size: 14, pad: 18, right: true }));
    x -= btnW('Đăng nhập', { size: 14, pad: 18 }) + 10;
    parts.push(btn(x, 18, 'Đăng ký', { kind: 'outline', h: 40, size: 14, pad: 18, right: true }));
    x -= btnW('Đăng ký', { size: 14, pad: 18 }) + 16;
  }
  const links = ['Chuyến đi', 'Yêu thích'], lw = links.map((l) => tw(l, 15, 500) + 32);
  const total = lw.reduce((a, b) => a + b, 0) + 8 + 4 * (links.length - 1);
  let lx = x - total;
  const nav = [rect(lx, 16, total, 44, { r: 22, fill: C.surface })];
  lx += 4;
  links.forEach((l, i) => {
    const on = o.active === l;
    if (on) nav.push(rect(lx, 20, lw[i], 36, { r: 18, fill: C.ink }));
    nav.push(tx(lx + lw[i] / 2, 43, l, { size: 15, w: 500, fill: on ? C.white : C.ink, anchor: 'middle' }));
    lx += lw[i] + 4;
  });
  parts.push(g('Menu chính', nav));
  return g('Header', parts);
}
function headerM(o = {}) {
  if (o.back) {
    return g('Thanh trên cùng', circ(36, 30, 20, { fill: C.surface, stroke: C.line }), icon('back', 26, 20, 20),
      tx(195, 36, o.back, { size: 16, w: 700, anchor: 'middle' }), heart(354, 30, false));
  }
  return g('Header', g('Logo', rect(16, 16, 120, 28, { r: 4, stroke: C.ink, sw: 1.5 }), tx(76, 35, 'VIVU STAY', { size: 13, w: 700, anchor: 'middle' })),
    o.admin ? tag(146, 18, 'Quản trị', 'dark') : '',
    g('Nút menu (mở Offcanvas)', circ(354, 30, 20, { fill: C.surface, stroke: C.line }), icon('menu', 344, 20, 20)));
}
function footerD(W, y) {
  const px = W >= 1200 ? 120 : 24;
  return g('Footer', rect(0, y, W, 100, { fill: C.ink }), tx(px, y + 44, 'VIVU STAY', { size: 15, w: 700, fill: C.white }),
    tx(px, y + 68, 'Dự án cuối khoá Front-end · Cybersoft Bootcamp 96', { size: 13, fill: C.onDark }),
    tx(W - px, y + 56, 'Về chúng tôi · Điều khoản · Liên hệ', { size: 13, fill: C.onDark, anchor: 'end' }));
}
const footerM = (y) => g('Footer', rect(0, y, 390, 120, { fill: C.ink }), tx(16, y + 36, 'VIVU STAY', { size: 15, w: 700, fill: C.white }),
  tx(16, y + 62, 'Dự án cuối khoá Front-end · Cybersoft Bootcamp 96', { size: 13, fill: C.onDark }),
  tx(16, y + 88, 'Về chúng tôi · Điều khoản · Liên hệ', { size: 13, fill: C.onDark }));
const bottomBar = (y, label, value, cta, sub) => g('Thanh cố định ở đáy màn hình', rect(0, y, 390, 80, { fill: C.surface }), ln(0, y, 390, y, C.line),
  tx(16, y + 32, label, { size: 12, fill: C.muted }), tx(16, y + 56, value, { size: 18, w: 800 }), sub ? tx(16 + tw(value, 18, 800) + 8, y + 56, sub, { size: 12, fill: C.muted }) : '',
  btn(374, y + 18, cta, { kind: 'dark', right: true }));

function searchD(x, y, w, dest = 'Bạn muốn đi đâu?') {
  const btnWd = 140, fw = [Math.round(w * 0.32), Math.round(w * 0.27)];
  fw.push(w - fw[0] - fw[1] - btnWd - 24);
  const defs = [['pin', 'Điểm đến', dest], ['calendar', 'Nhận phòng — Trả phòng', '20/01/2027 — 23/01/2027'], ['user', 'Khách và phòng', '2 người lớn · 0 trẻ em · 1 phòng']];
  const parts = [card(x, y, w, 80, { r: 20 })]; let fx = x;
  defs.forEach(([ic, lb, val], i) => {
    if (i) parts.push(ln(fx, y + 18, fx, y + 62));
    parts.push(g('Ô ' + lb, icon(ic, fx + 22, y + 30, 20, C.muted), tx(fx + 54, y + 33, lb, { size: 12, fill: C.muted }), tx(fx + 54, y + 57, val, { size: 16, fill: dest === val && i === 0 && val.startsWith('Bạn') ? C.muted : C.ink })));
    fx += fw[i];
  });
  parts.push(btn(x + w - 12, y + 12, 'Tìm', { kind: 'accent', h: 56, w: btnWd, icon: 'search', right: true }));
  return g('Thanh tìm kiếm', parts);
}
function searchStack(x, y, w, cols) {
  const ix = x + 16, iw = w - 32, parts = []; let yy = y + 16;
  let [s, h] = field(ix, yy, iw, 'Điểm đến', 'Bạn muốn đi đâu?', { iconL: 'pin', ph: true }); parts.push(s); yy += h + 12;
  if (cols === 2) {
    const hw = (iw - 12) / 2;
    [s, h] = field(ix, yy, hw, 'Nhận phòng — Trả phòng', '20/01 — 23/01/2027', { iconL: 'calendar' }); parts.push(s);
    [s] = field(ix + hw + 12, yy, hw, 'Khách và phòng', '2 người lớn · 1 phòng', { iconL: 'user', iconR: 'chevDown' }); parts.push(s); yy += h + 16;
  } else {
    [s, h] = field(ix, yy, iw, 'Nhận phòng — Trả phòng', '20/01 — 23/01/2027', { iconL: 'calendar' }); parts.push(s); yy += h + 12;
    [s, h] = field(ix, yy, iw, 'Khách và phòng', '2 người lớn · 0 trẻ em · 1 phòng', { iconL: 'user', iconR: 'chevDown' }); parts.push(s); yy += h + 16;
  }
  parts.push(btn(ix, yy, 'Tìm khách sạn', { kind: 'accent', h: 52, w: iw, icon: 'search' })); yy += 52 + 16;
  return [g('Thanh tìm kiếm', card(x, y, w, yy - y, { r: 20 }), parts), yy - y];
}

const HOTELS = [
  { city: 'Đà Nẵng', score: '9.5', label: 'Xuất sắc', reviews: '839', price: '1.450.000 ₫' },
  { city: 'Hà Nội', score: '9.8', label: 'Xuất sắc', reviews: '5.120', price: '2.100.000 ₫' },
  { city: 'Huế', score: '9.6', label: 'Xuất sắc', reviews: '5.455', price: '980.000 ₫' },
  { city: 'TP. Hồ Chí Minh', score: '9.4', label: 'Tuyệt vời', reviews: '12.788', price: '1.760.000 ₫' },
];
const CITIES = [['Đà Nẵng', '1.874 khách sạn'], ['Hà Nội', '4.192 khách sạn'], ['Đà Lạt', '1.728 khách sạn'], ['Phú Quốc', '1.270 khách sạn'], ['TP. Hồ Chí Minh', '4.843 khách sạn']];
function hotelCardV(x, y, w, d, o = {}) {
  const ih = o.imgH ?? Math.round(w * 0.62), h = ih + 152, b = y + ih;
  return [g(o.id ?? 'Thẻ khách sạn', card(x, y, w, h), img(x, y, w, ih, { r: 16, top: true, id: 'Ảnh khách sạn' }), heart(x + w - 26, y + 26, o.liked),
    tx(x + 16, b + 30, o.name ?? 'Tên khách sạn', { size: 16, w: 700 }), stars(x + 16, b + 40), tx(x + 16 + 4 * 16 + 6, b + 52, '· ' + d.city, { size: 13, fill: C.body }),
    score(x + 16, b + 66, d.score), tx(x + 64, b + 85, `${d.label} · ${d.reviews} đánh giá`, { size: 13, fill: C.body }),
    o.dates ? tx(x + 16, b + 134, o.dates, { size: 12, fill: C.muted }) : tx(x + 16, b + 134, 'Giá mỗi đêm từ', { size: 12, fill: C.muted }),
    tx(x + w - 16, b + 136, d.price, { size: 18, w: 800, anchor: 'end' })), h];
}
const cityCard = (x, y, w, ih, [name, count]) => g('Thẻ điểm đến ' + name, img(x, y, w, ih, { r: 16 }), tx(x, y + ih + 28, name, { size: 18, w: 700 }), tx(x, y + ih + 50, count, { size: 13, fill: C.body }));
const recentCard = (x, y, w) => g('Thẻ đã xem', card(x, y, w, 88), img(x + 12, y + 12, 64, 64, { r: 10 }), tx(x + 92, y + 38, 'Tên khách sạn', { size: 15, w: 700 }), tx(x + 92, y + 60, '20/01 — 23/01 · 2 người', { size: 13, fill: C.muted }), icon('chevRight', x + w - 34, y + 34, 20, C.muted));
const infoBox = (x, y, w, ic, label, value) => g('Ô ' + label, card(x, y, w, 64, { r: 12, fill: C.surface2 }), icon(ic, x + 16, y + 22, 20, C.body), tx(x + 48, y + 27, label, { size: 12, fill: C.muted }), tx(x + 48, y + 48, value, { size: 15, w: 700 }));
const AMEN = [['wifi', 'Wi-Fi miễn phí'], ['pool', 'Hồ bơi'], ['parking', 'Chỗ đỗ xe'], ['gym', 'Phòng gym'], ['leaf', 'Spa'], ['coffee', 'Bữa sáng'], ['snow', 'Điều hoà'], ['clock', 'Lễ tân 24 giờ']];
const amenity = (x, y, [ic, label]) => g('Tiện nghi ' + label, icon(ic, x, y, 20, C.ink), tx(x + 30, y + 15, label, { size: 15, fill: C.body }));

const ROOMS = [
  { room: 'Deluxe Giường Đôi', bed: '1 giường đôi lớn', size: '28 m² · Hướng thành phố', cap: '2 người lớn', offers: [
    { meal: 'Bao gồm bữa sáng', free: 'Huỷ miễn phí trước 18/01/2027', price: '4.200.000 ₫' },
    { meal: 'Chỉ phòng', nonref: true, price: '3.600.000 ₫' }] },
  { room: 'Suite Hướng Biển', bed: '1 giường King', size: '45 m² · Ban công hướng biển', cap: '2 người lớn', offers: [
    { meal: 'Bao gồm bữa sáng', free: 'Huỷ miễn phí trước 16/01/2027', price: '6.850.000 ₫' }] },
  { room: 'Phòng Gia Đình', bed: '2 giường đôi', size: '40 m² · Có bồn tắm', cap: '4 người', offers: [
    { meal: 'Bữa sáng và bữa tối', free: 'Huỷ miễn phí trước 18/01/2027', price: '7.400.000 ₫' }] },
];
const policyTag = (x, y, of) => (of.nonref ? tag(x, y, 'Không hoàn tiền', 'danger', 'x') : freeCancel(x, y, of.free));
const REVIEWS = [
  { name: 'Ngọc Hân', meta: 'Việt Nam · Tháng 12/2026', vivu: true, score: '9.0', title: 'Kỳ nghỉ tuyệt vời bên biển', pro: 'Phòng sạch, nhân viên thân thiện, gần biển Mỹ Khê', con: 'Bãi đỗ xe hơi nhỏ' },
  { name: 'David Lee', meta: 'Úc · Tháng 11/2026', score: '8.0', title: 'Vị trí thuận tiện', pro: 'Bữa sáng đa dạng, hồ bơi đẹp', con: 'Cách âm chưa tốt' },
];
function reviewCard(x, y, w, r) {
  const parts = [card(x, y, w, 156), avatar(x + 40, y + 40, 20, r.name), tx(x + 72, y + 36, r.name, { size: 15, w: 700 }), tx(x + 72, y + 55, r.meta, { size: 12, fill: C.muted }), score(x + w - 56, y + 22, r.score)];
  if (r.vivu) parts.push(tag(x + w - 66 - tagW('Khách Vivu Stay'), y + 24, 'Khách Vivu Stay', 'accent'));
  parts.push(tx(x + 20, y + 92, r.title, { size: 16, w: 700 }), icon('plusCircle', x + 20, y + 104, 16, C.success), tx(x + 44, y + 117, r.pro, { size: 14, fill: C.body }),
    icon('minusCircle', x + 20, y + 128, 16, C.danger), tx(x + 44, y + 141, r.con, { size: 14, fill: C.body }));
  return g('Thẻ đánh giá ' + r.name, parts);
}
const POL = [['Trẻ em', 'Trẻ em mọi lứa tuổi đều được chào đón. Trẻ dưới 6 tuổi ở miễn phí khi dùng giường có sẵn.'], ['Thú cưng', 'Không cho phép mang theo thú cưng.'], ['Thanh toán', 'Khách sạn chấp nhận Visa, Mastercard và tiền mặt.'], ['Giấy tờ', 'Cần xuất trình CCCD hoặc hộ chiếu khi nhận phòng.']];
function mapBlock(x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, lw = tw('Tên khách sạn', 14, 700) + 28;
  return g('Bản đồ (Leaflet)', img(x, y, w, h, { r: 20 }), circ(cx, cy, 22, { fill: C.ink }), icon('pin', cx - 11, cy - 12, 22, C.white),
    rect(cx - lw / 2, cy + 30, lw, 32, { r: 16, fill: C.surface, stroke: C.line }), tx(cx, cy + 51, 'Tên khách sạn', { size: 14, w: 700, anchor: 'middle' }));
}

const STEPS = ['Chọn phòng', 'Nhập thông tin', 'Xác nhận', 'Hoàn tất'];
function stepper(x, y, w, active) {
  const parts = [card(x, y, w, 72)], slot = (w - 48) / 4;
  STEPS.forEach((s, i) => {
    const cx = x + 40 + i * slot, cy = y + 36, done = i < active - 1, on = i === active - 1;
    parts.push(circ(cx, cy, 16, { fill: done ? C.accent : on ? C.ink : C.surface, stroke: done || on ? undefined : C.line, sw: 1.5 }));
    parts.push(done ? icon('check', cx - 8, cy - 8, 16, C.white) : tx(cx, cy + 5, String(i + 1), { size: 14, w: 700, fill: on ? C.white : C.muted, anchor: 'middle' }));
    parts.push(tx(cx + 26, cy + 5, s, { size: 15, w: on ? 700 : 500, fill: done || on ? C.ink : C.muted }));
    if (i < 3) parts.push(ln(cx + 26 + tw(s, 15, 600) + 14, cy, cx + slot - 28, cy, done ? C.accent : C.line, 2));
  });
  return g('Thanh tiến trình đặt phòng', parts);
}
function stepperM(x, y, w, active) {
  const parts = [tx(x, y + 14, `Bước ${active}/4`, { size: 12, fill: C.muted }), tx(x, y + 38, STEPS[active - 1], { size: 17, w: 700 })];
  if (active < 4) parts.push(tx(x + w, y + 38, 'Tiếp: ' + STEPS[active], { size: 13, fill: C.muted, anchor: 'end' }));
  const sw = (w - 18) / 4;
  for (let i = 0; i < 4; i++) parts.push(rect(x + i * (sw + 6), y + 52, sw, 4, { r: 2, fill: i < active ? C.accent : C.line }));
  return [g('Thanh tiến trình đặt phòng', parts), 60];
}
const sandboxNote = (x, y, w) => g('Ghi chú môi trường thử nghiệm', rect(x, y, w, 56, { r: 12, fill: C.accentSoft }), icon('info', x + 14, y + 18, 20, C.accentText),
  tx(x + 44, y + 24, 'Môi trường thử nghiệm', { size: 13, w: 700, fill: C.accentText }), tx(x + 44, y + 43, 'Không phát sinh thanh toán thật', { size: 13, fill: C.accentText }));
const priceRow = (x, y, w, l, v, o = {}) => g('Dòng ' + l, tx(x, y, l, { size: o.size ?? 14, w: o.bold ? 700 : 400, fill: o.bold ? C.ink : C.body }), tx(x + w, y, v, { size: o.vsize ?? o.size ?? 14, w: o.bold ? 800 : 600, anchor: 'end', fill: o.fill ?? C.ink }));
function summaryBooking(x, y, w) {
  const ix = x + 20, iw = w - 40, y0 = y + 20, half = iw / 2;
  const parts = [img(ix, y0, 96, 80, { r: 12 }), tx(ix + 112, y0 + 20, 'Tên khách sạn', { size: 16, w: 700 }), stars(ix + 112, y0 + 30), tx(ix + 112, y0 + 66, 'Sơn Trà, Đà Nẵng', { size: 13, fill: C.muted }),
    divider(ix, y0 + 100, iw),
    tx(ix, y0 + 126, 'Nhận phòng', { size: 12, fill: C.muted }), tx(ix, y0 + 148, 'T4, 20/01/2027', { size: 15, w: 700 }), tx(ix, y0 + 168, 'Từ 14:00', { size: 12, fill: C.muted }),
    tx(ix + half, y0 + 126, 'Trả phòng', { size: 12, fill: C.muted }), tx(ix + half, y0 + 148, 'T7, 23/01/2027', { size: 15, w: 700 }), tx(ix + half, y0 + 168, 'Trước 12:00', { size: 12, fill: C.muted }),
    tx(ix, y0 + 196, '3 đêm · 1 phòng · 2 người lớn', { size: 14, fill: C.body }), divider(ix, y0 + 214, iw),
    tx(ix, y0 + 240, 'Deluxe Giường Đôi', { size: 15, w: 700 }), icon('coffee', ix, y0 + 250, 16, C.body), tx(ix + 24, y0 + 263, 'Bao gồm bữa sáng', { size: 14, fill: C.body }),
    freeCancel(ix, y0 + 276, 'Huỷ miễn phí trước 18/01/2027'), divider(ix, y0 + 318, iw),
    priceRow(ix, y0 + 344, iw, 'Giá phòng (3 đêm)', '3.818.182 ₫'), priceRow(ix, y0 + 370, iw, 'Thuế và phí', '381.818 ₫'), divider(ix, y0 + 388, iw),
    priceRow(ix, y0 + 420, iw, 'Tổng cộng', '4.200.000 ₫', { bold: true, size: 17, vsize: 22 }), sandboxNote(ix, y0 + 440, iw)];
  const h = 440 + 56 + 40;
  return [g('Tóm tắt đặt phòng', card(x, y, w, h), parts), h];
}
function summaryCollapsed(x, y, w) {
  return [g('Tóm tắt đặt phòng (thu gọn)', card(x, y, w, 88), img(x + 14, y + 14, 60, 60, { r: 10 }), tx(x + 88, y + 36, 'Tên khách sạn', { size: 15, w: 700 }),
    tx(x + 88, y + 58, w < 500 ? '20/01 — 23/01 · 3 đêm' : '20/01 — 23/01 · 3 đêm · 2 người lớn', { size: 13, fill: C.muted }), tx(x + w - 40, y + 40, '4.200.000 ₫', { size: 16, w: 800, anchor: 'end' }),
    tx(x + w - 40, y + 62, 'Chi tiết', { size: 12, w: 600, fill: C.accentText, anchor: 'end' }), icon('chevDown', x + w - 34, y + 30, 20, C.muted)), 88];
}
const overlay = (W, H) => rect(0, 0, W, H, { fill: C.overlay, op: 0.5, id: 'Lớp phủ mờ' });
function dialog(W, H, w, h, title, build) {
  const x = Math.round((W - w) / 2), y = Math.round((H - h) / 2);
  return g('Hộp thoại ' + title, overlay(W, H), g('Hộp thoại', card(x, y, w, h, { r: 24, stroke: 'none' }), tx(x + 28, y + 48, title, { size: 22, w: 700 }), icon('x', x + w - 48, y + 26, 24, C.muted), build(x + 28, y + 72, w - 56, x, y)));
}
function hotelSummaryCard(x, y, w) {
  return [g('Khách sạn và ngày ở', card(x, y, w, 170), img(x + 20, y + 20, 160, 130, { r: 12 }), tx(x + 200, y + 48, 'Tên khách sạn', { size: 18, w: 700 }), stars(x + 200, y + 60),
    tx(x + 200, y + 100, '12 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng', { size: 14, fill: C.body }), icon('calendar', x + 200, y + 117, 18, C.body),
    tx(x + 226, y + 131, 'T4, 20/01/2027 — T7, 23/01/2027 · 3 đêm', { size: 15, w: 700 })), 170];
}

// ---------- Bảng & admin ----------
const NAV_ADMIN = [['grid', 'Dashboard'], ['users', 'Người dùng'], ['calendar', 'Đơn đặt phòng'], ['message', 'Đánh giá'], ['pin', 'Điểm đến nổi bật']];
function sidebar(H, active) {
  const parts = [rect(0, 0, 248, H, { fill: C.surface }), ln(248, 0, 248, H), g('Logo', rect(24, 24, 140, 32, { r: 4, stroke: C.ink, sw: 1.5 }), tx(94, 45, 'VIVU STAY', { size: 15, w: 700, anchor: 'middle' })),
    tx(24, 90, 'QUẢN TRỊ', { size: 11, w: 700, fill: C.muted })];
  NAV_ADMIN.forEach(([ic, l], i) => {
    const y = 106 + i * 50, on = l === active;
    if (on) parts.push(rect(16, y, 216, 44, { r: 22, fill: C.ink }));
    parts.push(icon(ic, 32, y + 12, 20, on ? C.white : C.body), tx(64, y + 27, l, { size: 15, w: on ? 600 : 500, fill: on ? C.white : C.body }));
  });
  parts.push(divider(16, H - 124, 216), icon('home', 32, H - 104, 20, C.body), tx(64, H - 89, 'Về trang khách', { size: 15, fill: C.body }),
    icon('logout', 32, H - 58, 20, C.danger), tx(64, H - 43, 'Đăng xuất', { size: 15, fill: C.danger }));
  return g('Thanh bên quản trị', parts);
}
const adminUser = (right, y) => g('Tài khoản quản trị', avatar(right - 150, y + 20, 18, 'Quản Trị'), tx(right - 124, y + 25, 'Quản trị viên', { size: 14, w: 600 }), icon('chevDown', right - 20, y + 11, 18));
function table(x, y, w, cols, rows, o = {}) {
  const rh = o.rowH ?? 56, parts = [o.roundTop ? `<path d="M${x} ${y + 44}V${y + 16}Q${x} ${y} ${x + 16} ${y}H${x + w - 16}Q${x + w} ${y} ${x + w} ${y + 16}V${y + 44}Z" fill="${C.surface2}"/>` : rect(x, y, w, 44, { fill: C.surface2 })];
  let cx = x;
  cols.forEach((c) => { parts.push(tx(cx + 16, y + 27, c.t, { size: 13, w: 600, fill: C.muted })); cx += c.w; });
  rows.forEach((r, i) => {
    const ry = y + 44 + i * rh; parts.push(ln(x, ry, x + w, ry));
    let cx2 = x;
    r.forEach((cell, j) => {
      parts.push(typeof cell === 'function' ? cell(cx2 + 16, ry, cols[j].w - 32, rh) : tx(cx2 + 16, ry + rh / 2 + 5, cell, { size: 14, fill: j === 0 ? C.ink : C.body, w: j === 0 ? 600 : 400 }));
      cx2 += cols[j].w;
    });
  });
  return [g(o.id ?? 'Bảng dữ liệu', parts), 44 + rows.length * rh];
}
const chipCell = (label, kind) => (x, y, w, h) => tag(x, y + h / 2 - 12, label, kind);
const STATUS = { 'Đã xác nhận': 'success', 'Đã huỷ': 'danger', 'Huỷ có phí': 'neutral', 'Hoạt động': 'success', 'Đã khoá': 'danger' };
const BOOKINGS = [
  ['VS-7F3K2Q', 'Nguyễn Minh Anh', 'Tên khách sạn A', '20/01/2027', '4.200.000 ₫', 'Đã xác nhận'],
  ['VS-2M8P1X', 'Trần Văn Bình', 'Tên khách sạn B', '18/01/2027', '2.940.000 ₫', 'Đã huỷ'],
  ['VS-9K4T7R', 'Lê Thu Hà', 'Tên khách sạn C', '15/01/2027', '6.850.000 ₫', 'Đã xác nhận'],
  ['VS-5H2W9C', 'Phạm Quốc Huy', 'Tên khách sạn D', '12/01/2027', '3.600.000 ₫', 'Huỷ có phí'],
  ['VS-8D6N3B', 'Võ Ngọc Lan', 'Tên khách sạn E', '10/01/2027', '1.980.000 ₫', 'Đã xác nhận'],
];
const USERS = [
  ['Nguyễn Minh Anh', 'minhanh@example.com', '0901 234 567', 'USER', 'Hoạt động', '12/12/2026'],
  ['Trần Văn Bình', 'binh.tran@example.com', '0912 345 678', 'USER', 'Đã khoá', '10/12/2026'],
  ['Lê Thu Hà', 'thuha@example.com', '0987 654 321', 'ADMIN', 'Hoạt động', '02/12/2026'],
  ['Phạm Quốc Huy', 'huy.pham@example.com', '0903 111 222', 'USER', 'Hoạt động', '28/11/2026'],
  ['Võ Ngọc Lan', 'ngoclan@example.com', '0938 222 333', 'USER', 'Hoạt động', '25/11/2026'],
  ['Đặng Gia Bảo', 'giabao@example.com', '0977 444 555', 'USER', 'Hoạt động', '20/11/2026'],
  ['Bùi Thanh Tâm', 'thanhtam@example.com', '0966 555 666', 'USER', 'Đã khoá', '15/11/2026'],
  ['Hoàng Mai Chi', 'maichi@example.com', '0909 666 777', 'USER', 'Hoạt động', '09/11/2026'],
];
function barChart(x, y, w, h, vals) {
  const max = 40, parts = [], bw = (w - 40) / vals.length;
  for (let i = 0; i <= 4; i++) { const yy = y + h - (h * i) / 4; parts.push(ln(x + 32, yy, x + w, yy, C.line, 1, i ? '4 4' : undefined), tx(x + 22, yy + 4, String(i * 10), { size: 11, fill: C.muted, anchor: 'end' })); }
  vals.forEach((v, i) => {
    const bh = (h * v) / max, bx = x + 40 + i * bw + bw * 0.2;
    parts.push(rect(bx, y + h - bh, bw * 0.6, bh, { r: 4, fill: i === vals.length - 1 ? C.ink : C.accent }));
    if (i % 2 === 0) parts.push(tx(bx + bw * 0.3, y + h + 20, `${String(10 + i).padStart(2, '0')}/12`, { size: 11, fill: C.muted, anchor: 'middle' }));
  });
  return g('Biểu đồ cột', parts);
}
const statCard = (x, y, w, ic, label, value, delta) => g('Thẻ số liệu ' + label, card(x, y, w, 120), circ(x + 40, y + 40, 20, { fill: C.accentSoft }), icon(ic, x + 30, y + 30, 20, C.accent),
  tx(x + 72, y + 46, label, { size: 14, fill: C.body }), tx(x + 20, y + 96, value, { size: 28, w: 800 }), tx(x + w - 20, y + 96, delta, { size: 12, fill: C.muted, anchor: 'end' }));
const STATS = [['users', 'Tổng người dùng', '128', '+12 tuần này'], ['calendar', 'Tổng đơn', '342', '+38 tuần này'], ['x', 'Đơn huỷ', '27', '7,9%'], ['chart', 'Doanh thu giả lập', '1,24 tỷ ₫', 'Sandbox']];
const CHART = [12, 18, 15, 22, 19, 25, 21, 28, 24, 30, 26, 33, 29, 35];

// ---------- Lưu file ----------
const files = [];
function save(name, title, group, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}">\n<title>${esc(title)}</title>\n${rect(0, 0, w, h, { fill: C.page, id: 'Nền trang' })}\n${body}\n</svg>\n`;
  writeFileSync(join(OUT, name), svg);
  files.push({ name, title, group, w, h });
}

// =====================================================================
// 01 · TRANG CHỦ
// =====================================================================
{
  const W = 1440, X = 120, b = [headerD(W)];
  b.push(g('Hero', tx(X, 132, 'Thứ Tư, 23/12/2026', { size: 13, fill: C.body }), tx(X, 196, 'Tìm chỗ nghỉ cho', { size: 48, w: 800 }), tx(X, 254, 'chuyến đi tiếp theo', { size: 48, w: 800 }),
    tx(X, 298, 'Hơn 31.000 khách sạn tại Việt Nam, giá thật, đặt trong vài bước', { size: 17, fill: C.body }), img(760, 96, 560, 224, { r: 24, id: 'Ảnh hero' })));
  b.push(searchD(X, 344, 1200));
  b.push(g('Điểm đến nổi bật', secTitle(X, 500, 'Điểm đến nổi bật', { sub: 'Thành phố do quản trị viên chọn', right: [X + 1200, 'Xem tất cả'] }), CITIES.map((c, i) => cityCard(X + i * 244, 552, 224, 180, c))));
  b.push(g('Khách sạn được đánh giá cao', secTitle(X, 850, 'Khách sạn được đánh giá cao', { sub: 'Theo điểm của khách đã lưu trú' }), HOTELS.map((d, i) => hotelCardV(X + i * 305, 902, 285, d, { imgH: 180, id: 'Thẻ khách sạn ' + (i + 1) })[0])));
  b.push(g('Đã xem gần đây', tx(X, 1300, 'Đã xem gần đây', { size: 22, w: 700 }), [0, 1, 2].map((i) => recentCard(X + i * 407, 1324, 386))));
  b.push(footerD(W, 1472));
  save('01-trang-chu-desktop.svg', 'Trang chủ — Desktop 1440', 'Khách', W, 1572, b.join('\n'));
}
{
  const W = 820, X = 24, CW = 772, b = [headerD(W)];
  b.push(g('Hero', tx(X, 140, 'Tìm chỗ nghỉ cho', { size: 36, w: 800 }), tx(X, 184, 'chuyến đi tiếp theo', { size: 36, w: 800 }),
    tx(X, 220, 'Hơn 31.000 khách sạn tại Việt Nam, giá thật, đặt trong vài bước', { size: 15, fill: C.body }), img(X, 244, CW, 180, { r: 24, id: 'Ảnh hero' })));
  const [s, sh] = searchStack(X, 448, CW, 2); b.push(s);
  let y = 448 + sh + 56;
  b.push(g('Điểm đến nổi bật', secTitle(X, y, 'Điểm đến nổi bật', { size: 24, right: [X + CW, 'Xem tất cả'] }), CITIES.slice(0, 3).map((c, i) => cityCard(X + i * 260, y + 24, 244, 160, c))));
  y += 24 + 160 + 52 + 56;
  b.push(g('Khách sạn được đánh giá cao', secTitle(X, y, 'Khách sạn được đánh giá cao', { size: 24 }), HOTELS.slice(0, 2).map((d, i) => hotelCardV(X + i * 394, y + 24, 378, d, { imgH: 200, id: 'Thẻ khách sạn ' + (i + 1) })[0])));
  y += 24 + 352 + 56;
  b.push(g('Đã xem gần đây', tx(X, y, 'Đã xem gần đây', { size: 22, w: 700 }), [0, 1].map((i) => recentCard(X + i * 394, y + 20, 378))));
  y += 20 + 88 + 56;
  b.push(footerD(W, y));
  save('01-trang-chu-ipad.svg', 'Trang chủ — iPad 820', 'Khách', W, y + 100, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  b.push(g('Hero', tx(X, 106, 'Tìm chỗ nghỉ cho', { size: 26, w: 800 }), tx(X, 138, 'chuyến đi tiếp theo', { size: 26, w: 800 }), tx(X, 166, 'Hơn 31.000 khách sạn tại Việt Nam', { size: 14, fill: C.body })));
  const [s, sh] = searchStack(X, 188, CW, 1); b.push(s);
  let y = 188 + sh + 48;
  b.push(g('Điểm đến nổi bật (cuộn ngang)', secTitle(X, y, 'Điểm đến nổi bật', { size: 20, right: [X + CW, 'Tất cả'] }), CITIES.slice(0, 3).map((c, i) => cityCard(X + i * 166, y + 20, 150, 120, c))));
  y += 20 + 120 + 52 + 48;
  b.push(g('Khách sạn được đánh giá cao', secTitle(X, y, 'Được đánh giá cao', { size: 20 }), HOTELS.slice(0, 2).map((d, i) => hotelCardV(X, y + 20 + i * 358, CW, d, { imgH: 190, id: 'Thẻ khách sạn ' + (i + 1) })[0])));
  y += 20 + 342 * 2 + 16 + 48;
  b.push(g('Đã xem gần đây', tx(X, y, 'Đã xem gần đây', { size: 20, w: 700 }), recentCard(X, y + 20, CW)));
  y += 20 + 88 + 48;
  b.push(footerM(y));
  save('01-trang-chu-iphone.svg', 'Trang chủ — iPhone 390', 'Khách', 390, y + 120, b.join('\n'));
}

// =====================================================================
// 03 · CHI TIẾT KHÁCH SẠN
// =====================================================================
{
  const W = 1440, X = 120, b = [headerD(W)];
  b.push(tx(X, 112, 'Trang chủ  /  Đà Nẵng  /  Tên khách sạn', { size: 13, fill: C.muted, id: 'Breadcrumb' }));
  b.push(g('Tên và địa chỉ', tx(X, 160, 'Tên khách sạn', { size: 30, w: 800 }), stars(X + tw('Tên khách sạn', 30, 800) + 12, 142, 4, 18),
    icon('pin', X, 176, 18, C.body), tx(X + 24, 190, '12 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng · ', { size: 14, fill: C.body }), link(X + 24 + tw('12 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng · ', 14), 190, 'Xem trên bản đồ'),
    heart(X + 1200 - btnW('Chọn phòng') - 34, 162, false), btn(X + 1200, 140, 'Chọn phòng', { right: true })));
  b.push(g('Thư viện ảnh', img(X, 220, 690, 420, { r: 20, id: 'Ảnh lớn' }), [0, 1, 2, 3].map((i) => img(826 + (i % 2) * 255, 220 + Math.floor(i / 2) * 218, 239, 202, { r: 16, id: 'Ảnh nhỏ ' + (i + 1) })),
    btn(1308, 588, 'Xem tất cả 32 ảnh', { kind: 'soft', h: 40, size: 14, icon: 'grid', right: true })));
  // Tổng quan + tiện nghi
  const L = [secTitle(X, 712, 'Tổng quan', { size: 22 })];
  const [p, ph] = para(X, 724, 'Khách sạn 4 sao cách biển Mỹ Khê 300 m, có hồ bơi vô cực trên tầng thượng, nhà hàng phục vụ bữa sáng tự chọn và phòng gym mở cửa 24 giờ. Phòng nghỉ rộng rãi, nhiều phòng có ban công nhìn ra biển hoặc thành phố.', 790);
  L.push(p, link(X, 724 + ph + 24, 'Xem thêm'));
  L.push(infoBox(X, 852, 387, 'clock', 'Nhận phòng', 'Từ 14:00'), infoBox(X + 403, 852, 387, 'clock', 'Trả phòng', 'Trước 12:00'));
  L.push(secTitle(X, 966, 'Tiện nghi', { size: 22 }), AMEN.map((a, i) => amenity(X + (i % 4) * 200, 990 + Math.floor(i / 4) * 40, a)), link(X, 1094, 'Xem tất cả 42 tiện nghi'));
  b.push(g('Tổng quan và tiện nghi', L));
  b.push(g('Tóm tắt (dính bên phải)', card(934, 692, 386, 378), score(954, 712, '8.6', true), tx(1022, 730, 'Tuyệt vời', { size: 17, w: 700 }), tx(1022, 750, '1.204 đánh giá', { size: 13, fill: C.muted }),
    divider(954, 776, 346), img(954, 792, 346, 116, { r: 12, id: 'Bản đồ thu nhỏ' }), icon('pin', 1115, 836, 24, C.ink), tx(954, 938, 'Giá từ', { size: 13, fill: C.muted }),
    tx(954, 968, '3.600.000 ₫', { size: 24, w: 800 }), tx(954, 990, 'cho 3 đêm, 2 người lớn', { size: 13, fill: C.muted }), btn(954, 1006, 'Xem phòng trống', { w: 346 })));
  // Phòng trống
  let y = 1170;
  b.push(secTitle(X, y, 'Phòng trống', { size: 26 }));
  b.push(g('Thanh chọn ngày', card(X, y + 20, 1200, 72), icon('calendar', X + 24, y + 46, 20, C.body), tx(X + 56, y + 49, 'Nhận phòng — Trả phòng', { size: 12, fill: C.muted }), tx(X + 56, y + 71, '20/01 — 23/01/2027 · 3 đêm', { size: 15, w: 600 }),
    ln(X + 400, y + 38, X + 400, y + 74), icon('user', X + 424, y + 46, 20, C.body), tx(X + 456, y + 49, 'Khách', { size: 12, fill: C.muted }), tx(X + 456, y + 71, '2 người lớn · 1 phòng', { size: 15, w: 600 }),
    btn(X + 1176, y + 34, 'Đổi ngày', { kind: 'outline', h: 44, right: true })));
  const cols = [['Loại phòng', 300], ['Sức chứa', 130], ['Lựa chọn của bạn', 370], ['Giá cho 3 đêm', 220], ['', 180]];
  const ty = y + 116, RH = 104, T = [rect(X, ty, 1200, 48, { fill: C.surface2 })];
  let cx = X; cols.forEach(([t, w]) => { T.push(tx(cx + 20, ty + 30, t, { size: 13, w: 600, fill: C.muted })); cx += w; });
  let ry = ty + 48;
  ROOMS.forEach((r) => {
    const span = r.offers.length * RH;
    T.push(ln(X, ry, X + 1200, ry), g('Loại phòng ' + r.room, tx(X + 20, ry + 34, r.room, { size: 16, w: 700, fill: C.accentText, deco: 'underline' }), icon('bed', X + 20, ry + 46, 16, C.body), tx(X + 44, ry + 59, r.bed, { size: 14, fill: C.body }), tx(X + 20, ry + 84, r.size, { size: 13, fill: C.muted })));
    T.push(icon('users', X + 320, ry + 24, 18, C.body), tx(X + 346, ry + 38, r.cap, { size: 14, fill: C.body }), ln(X + 300, ry, X + 300, ry + span));
    r.offers.forEach((of, k) => {
      const oy = ry + k * RH;
      if (k) T.push(ln(X + 300, oy, X + 1200, oy));
      T.push(g('Lựa chọn ' + of.price, icon('coffee', X + 450, oy + 24, 18, C.body), tx(X + 476, oy + 38, of.meal, { size: 14, fill: C.body }), policyTag(X + 450, oy + 54, of),
        tx(X + 1000, oy + 44, of.price, { size: 20, w: 800, anchor: 'end' }), tx(X + 1000, oy + 66, 'Đã gồm thuế và phí', { size: 12, fill: C.muted, anchor: 'end' }), btn(X + 1176, oy + 30, 'Đặt ngay', { right: true })));
    });
    ry += span;
  });
  b.push(g('Bảng phòng trống', card(X, ty, 1200, ry - ty), T, ln(X + 430, ty, X + 430, ry), ln(X + 800, ty, X + 800, ry)));
  b.push(tx(X, ry + 28, 'Giá đã gồm thuế và phí. Hạn huỷ miễn phí tính theo giờ địa phương của khách sạn.', { size: 13, fill: C.muted }));
  // Đánh giá
  y = ry + 100;
  b.push(secTitle(X, y, 'Đánh giá của khách', { size: 26 }));
  const bars = [['Sạch sẽ', 9.0], ['Vị trí', 9.2], ['Nhân viên', 8.8], ['Đáng giá tiền', 8.1]];
  b.push(g('Tổng hợp điểm', card(X, y + 24, 280, 328), score(X + 20, y + 44, '8.6', true), tx(X + 88, y + 62, 'Tuyệt vời', { size: 18, w: 700 }), tx(X + 88, y + 82, '1.204 đánh giá', { size: 13, fill: C.muted }),
    tx(X + 20, y + 120, '37 đánh giá từ khách Vivu Stay', { size: 13, fill: C.body }),
    bars.map(([l, v], i) => g('Điểm ' + l, tx(X + 20, y + 162 + i * 46, l, { size: 13, fill: C.body }), tx(X + 260, y + 162 + i * 46, v.toFixed(1), { size: 13, w: 700, anchor: 'end' }),
      rect(X + 20, y + 172 + i * 46, 240, 6, { r: 3, fill: C.surface2 }), rect(X + 20, y + 172 + i * 46, 24 * v, 6, { r: 3, fill: C.accent })))));
  b.push(g('Danh sách đánh giá', REVIEWS.map((r, i) => reviewCard(X + 304, y + 24 + i * 172, 896, r)), btn(X + 304, y + 368, 'Xem tất cả đánh giá', { kind: 'outline' })));
  // Chính sách
  y += 470;
  b.push(secTitle(X, y, 'Chính sách khách sạn', { size: 26 }));
  b.push(g('Chính sách', card(X, y + 24, 1200, POL.length * 56 + 16), POL.map(([l, t], i) => g('Chính sách ' + l, i ? ln(X + 24, y + 32 + i * 56, X + 1176, y + 32 + i * 56) : '', tx(X + 24, y + 66 + i * 56, l, { size: 15, w: 700 }), tx(X + 264, y + 66 + i * 56, t, { size: 15, fill: C.body })))));
  y += 24 + POL.length * 56 + 16 + 76;
  b.push(secTitle(X, y, 'Vị trí', { size: 26 }), mapBlock(X, y + 24, 1200, 320), tx(X, y + 376, '12 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng · Cách trung tâm 2,1 km', { size: 14, fill: C.body }));
  y += 440;
  b.push(footerD(W, y));
  save('03-chi-tiet-khach-san-desktop.svg', 'Chi tiết khách sạn — Desktop 1440', 'Khách', W, y + 100, b.join('\n'));
}
function roomCard(x, y, w, r, of, compact) {
  const parts = [card(x, y, w, compact ? 210 : 150), tx(x + 20, y + 34, r.room, { size: 16, w: 700 }), icon('bed', x + 20, y + 46, 16, C.body), tx(x + 44, y + 59, `${r.bed} · ${r.cap}`, { size: 14, fill: C.body }),
    icon('coffee', x + 20, y + 72, 16, C.body), tx(x + 44, y + 85, of.meal, { size: 14, fill: C.body }), policyTag(x + 20, y + 100, of)];
  if (compact) parts.push(divider(x + 20, y + 140, w - 40), tx(x + 20, y + 170, of.price, { size: 20, w: 800 }), tx(x + 20, y + 190, 'cho 3 đêm, đã gồm thuế', { size: 12, fill: C.muted }), btn(x + w - 20, y + 150, 'Chọn', { right: true }));
  else parts.push(tx(x + w - 20, y + 44, of.price, { size: 20, w: 800, anchor: 'end' }), tx(x + w - 20, y + 64, 'cho 3 đêm, đã gồm thuế', { size: 12, fill: C.muted, anchor: 'end' }), btn(x + w - 20, y + 86, 'Đặt ngay', { right: true }));
  return [g('Thẻ phòng ' + r.room, parts), compact ? 210 : 150];
}
{
  const W = 820, X = 24, CW = 772, b = [headerD(W)];
  b.push(tx(X, 104, 'Trang chủ  /  Đà Nẵng  /  Tên khách sạn', { size: 13, fill: C.muted }));
  b.push(g('Tên và địa chỉ', tx(X, 142, 'Tên khách sạn', { size: 26, w: 800 }), stars(X + tw('Tên khách sạn', 26, 800) + 12, 126, 4, 16), icon('pin', X, 156, 16, C.body), tx(X + 22, 169, 'Sơn Trà, Đà Nẵng · ', { size: 14, fill: C.body }), link(X + 22 + tw('Sơn Trà, Đà Nẵng · ', 14), 169, 'Xem trên bản đồ'),
    score(X, 184, '8.6'), tx(X + 50, 203, 'Tuyệt vời · 1.204 đánh giá', { size: 14, fill: C.body }), heart(X + CW - 16, 138, false)));
  b.push(g('Thư viện ảnh', img(X, 228, CW, 360, { r: 20, id: 'Ảnh lớn' }), [0, 1, 2, 3].map((i) => img(X + i * 197, 600, 181, 110, { r: 12, id: 'Ảnh nhỏ ' + (i + 1) }))));
  b.push(g('Thanh giá', card(X, 734, CW, 96), tx(X + 24, 768, 'Giá từ', { size: 13, fill: C.muted }), tx(X + 24, 798, '3.600.000 ₫', { size: 22, w: 800 }), tx(X + 24 + tw('3.600.000 ₫', 22, 800) + 10, 798, 'cho 3 đêm, 2 người lớn', { size: 13, fill: C.muted }), btn(X + CW - 24, 760, 'Xem phòng trống', { right: true })));
  let y = 884;
  const [p, ph] = para(X, y + 12, 'Khách sạn 4 sao cách biển Mỹ Khê 300 m, có hồ bơi vô cực trên tầng thượng, nhà hàng phục vụ bữa sáng tự chọn và phòng gym mở cửa 24 giờ.', CW);
  b.push(secTitle(X, y, 'Tổng quan', { size: 22 }), p); y += 12 + ph + 16;
  b.push(infoBox(X, y, 378, 'clock', 'Nhận phòng', 'Từ 14:00'), infoBox(X + 394, y, 378, 'clock', 'Trả phòng', 'Trước 12:00')); y += 64 + 56;
  b.push(secTitle(X, y, 'Tiện nghi', { size: 22 }), g('Danh sách tiện nghi', AMEN.map((a, i) => amenity(X + (i % 2) * 394, y + 24 + Math.floor(i / 2) * 40, a)))); y += 24 + 160 + 48;
  b.push(secTitle(X, y, 'Phòng trống', { size: 24 }));
  b.push(g('Thanh chọn ngày', card(X, y + 20, CW, 64), icon('calendar', X + 20, y + 42, 20, C.body), tx(X + 50, y + 57, '20/01 — 23/01/2027 · 3 đêm · 2 người lớn', { size: 15, w: 600 }), btn(X + CW - 12, y + 30, 'Đổi ngày', { kind: 'outline', h: 44, right: true })));
  y += 100;
  const offers = ROOMS.flatMap((r) => r.offers.map((of) => [r, of])).slice(0, 3);
  offers.forEach(([r, of]) => { const [s, h] = roomCard(X, y, CW, r, of); b.push(s); y += h + 12; });
  y += 44;
  b.push(secTitle(X, y, 'Đánh giá của khách', { size: 24 }), g('Tổng hợp điểm', card(X, y + 20, CW, 88), score(X + 20, y + 42, '8.6', true), tx(X + 92, y + 60, 'Tuyệt vời', { size: 18, w: 700 }), tx(X + 92, y + 82, '1.204 đánh giá · 37 từ khách Vivu Stay', { size: 13, fill: C.muted }), link(X + CW - 20, y + 70, 'Xem tất cả', { anchor: 'end' })));
  y += 124;
  REVIEWS.forEach((r) => { b.push(reviewCard(X, y, CW, r)); y += 172; });
  y += 40;
  b.push(secTitle(X, y, 'Chính sách khách sạn', { size: 24 }));
  const P2 = [card(X, y + 20, CW, POL.length * 72 + 8)];
  POL.forEach(([l, t], i) => { P2.push(i ? ln(X + 20, y + 24 + i * 72, X + CW - 20, y + 24 + i * 72) : '', tx(X + 20, y + 52 + i * 72, l, { size: 15, w: 700 }), tx(X + 20, y + 76 + i * 72, t, { size: 14, fill: C.body })); });
  b.push(g('Chính sách', P2)); y += 20 + POL.length * 72 + 8 + 56;
  b.push(secTitle(X, y, 'Vị trí', { size: 24 }), mapBlock(X, y + 20, CW, 240)); y += 20 + 240 + 56;
  b.push(footerD(W, y));
  save('03-chi-tiet-khach-san-ipad.svg', 'Chi tiết khách sạn — iPad 820', 'Khách', W, y + 100, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM({ back: 'Tên khách sạn' })];
  b.push(g('Thư viện ảnh (vuốt ngang)', img(0, 60, 390, 260, { id: 'Ảnh lớn' }), rect(318, 284, 56, 24, { r: 12, fill: C.overlay, op: 0.7 }), tx(346, 300, '1/32', { size: 12, w: 600, fill: C.white, anchor: 'middle' })));
  b.push(g('Tên và địa chỉ', tx(X, 360, 'Tên khách sạn', { size: 22, w: 800 }), stars(X, 372, 4, 14), tx(X + 70, 384, '· Khách sạn', { size: 13, fill: C.muted }),
    icon('pin', X, 396, 16, C.body), tx(X + 22, 409, 'Sơn Trà, Đà Nẵng · ', { size: 14, fill: C.body }), link(X + 22 + tw('Sơn Trà, Đà Nẵng · ', 14), 409, 'Xem bản đồ'),
    score(X, 424, '8.6'), tx(X + 50, 443, 'Tuyệt vời · 1.204 đánh giá', { size: 14, fill: C.body })));
  b.push(infoBox(X, 472, 171, 'clock', 'Nhận phòng', 'Từ 14:00'), infoBox(X + 187, 472, 171, 'clock', 'Trả phòng', 'Trước 12:00'));
  let y = 584;
  b.push(secTitle(X, y, 'Tiện nghi', { size: 18 }), g('Danh sách tiện nghi', AMEN.slice(0, 6).map((a, i) => amenity(X + (i % 2) * 180, y + 20 + Math.floor(i / 2) * 36, a))), link(X, y + 140, 'Xem tất cả 42 tiện nghi'));
  y += 192;
  const [p, ph] = para(X, y + 10, 'Khách sạn 4 sao cách biển Mỹ Khê 300 m, có hồ bơi vô cực trên tầng thượng, nhà hàng phục vụ bữa sáng tự chọn và phòng gym mở cửa 24 giờ.', CW, { size: 14 });
  b.push(secTitle(X, y, 'Tổng quan', { size: 18 }), p, link(X, y + 10 + ph + 20, 'Xem thêm'));
  y += 10 + ph + 72;
  b.push(secTitle(X, y, 'Phòng trống', { size: 18 }), g('Thanh chọn ngày', card(X, y + 16, CW, 56, { r: 14 }), icon('calendar', X + 16, y + 34, 18, C.body), tx(X + 44, y + 49, '20/01 — 23/01 · 2 người lớn', { size: 14, w: 600 }), link(X + CW - 16, y + 49, 'Đổi', { anchor: 'end' })));
  y += 88;
  ROOMS.slice(0, 2).forEach((r) => { const [s, h] = roomCard(X, y, CW, r, r.offers[0], true); b.push(s); y += h + 12; });
  b.push(btn(X, y, 'Xem thêm 2 lựa chọn', { kind: 'outline', w: CW })); y += 44 + 52;
  b.push(secTitle(X, y, 'Đánh giá', { size: 18 }), g('Tổng hợp điểm', card(X, y + 16, CW, 72, { r: 14 }), score(X + 16, y + 38, '8.6'), tx(X + 66, y + 50, 'Tuyệt vời', { size: 15, w: 700 }), tx(X + 66, y + 68, '1.204 đánh giá', { size: 12, fill: C.muted })));
  y += 104;
  const r0 = REVIEWS[0];
  b.push(g('Thẻ đánh giá ' + r0.name, card(X, y, CW, 172), avatar(X + 36, y + 36, 18, r0.name), tx(X + 64, y + 32, r0.name, { size: 15, w: 700 }), tx(X + 64, y + 50, r0.meta, { size: 12, fill: C.muted }), score(X + CW - 56, y + 18, r0.score),
    tag(X + 16, y + 68, 'Khách Vivu Stay'), tx(X + 16, y + 116, r0.title, { size: 15, w: 700 }), icon('plusCircle', X + 16, y + 126, 16, C.success), tx(X + 40, y + 139, 'Phòng sạch, nhân viên thân thiện', { size: 13, fill: C.body }),
    icon('minusCircle', X + 16, y + 146, 16, C.danger), tx(X + 40, y + 159, r0.con, { size: 13, fill: C.body })));
  y += 172 + 20;
  b.push(link(X, y + 10, 'Xem tất cả đánh giá')); y += 60;
  b.push(secTitle(X, y, 'Chính sách', { size: 18 }));
  const P3 = [card(X, y + 16, CW, 4 * 76 + 8, { r: 14 })];
  POL.forEach(([l, t], i) => { const [pp] = para(X + 16, y + 52 + i * 76, t, CW - 32, { size: 13, lh: 18 }); P3.push(i ? ln(X + 16, y + 20 + i * 76, X + CW - 16, y + 20 + i * 76) : '', tx(X + 16, y + 46 + i * 76, l, { size: 14, w: 700 }), pp); });
  b.push(g('Chính sách', P3)); y += 16 + 4 * 76 + 8 + 48;
  b.push(secTitle(X, y, 'Vị trí', { size: 18 }), mapBlock(X, y + 16, CW, 200)); y += 16 + 200 + 40;
  b.push(footerM(y)); y += 120;
  b.push(bottomBar(y, 'Giá từ · 3 đêm, 2 người lớn', '3.600.000 ₫', 'Chọn phòng')); y += 80;
  save('03-chi-tiet-khach-san-iphone.svg', 'Chi tiết khách sạn — iPhone 390', 'Khách', 390, y, b.join('\n'));
}

// =====================================================================
// 04 · NHẬP THÔNG TIN · 05 · XÁC NHẬN
// =====================================================================
function guestForm(x, y, w, cols) {
  // trả về [svg, h] gồm 3 thẻ: người đặt, khách phòng 1, yêu cầu đặc biệt
  const out = []; let yy = y;
  const colW = cols === 2 ? (w - 48 - 16) / 2 : w - 32, ix = x + (cols === 2 ? 24 : 16);
  const grid = (items, startY) => {
    let cy = startY, parts = [];
    for (let i = 0; i < items.length; i += cols) {
      let rowH = 0;
      items.slice(i, i + cols).forEach(([l, v, o], k) => { const [s, h] = field(ix + k * (colW + 16), cy, colW, l, v, o); parts.push(s); rowH = Math.max(rowH, h); });
      cy += rowH + 14;
    }
    return [parts, cy - startY];
  };
  // Người đặt
  const top = cols === 2 ? 84 : 104;
  let [fs, fh] = grid([['Họ', 'NGUYEN'], ['Tên đệm và tên', 'MINH ANH'], ['Email', 'minhanh@example.com'], ['Số điện thoại', '0901 234 567'], ['Quốc tịch', 'Việt Nam (VN)', { iconR: 'chevDown' }]], yy + top);
  let h = top + fh + 10;
  out.push(g('Thẻ thông tin người đặt', card(x, yy, w, h), tx(ix, yy + 40, 'Thông tin người đặt', { size: 20, w: 700 }), icon('user', ix, yy + 52, 16, C.muted), cols === 2 ? tx(ix + 22, yy + 65, 'Đã tự điền từ hồ sơ. Nhập họ tên không dấu như trên giấy tờ.', { size: 13, fill: C.muted }) : [tx(ix + 22, yy + 65, 'Đã tự điền từ hồ sơ của bạn.', { size: 13, fill: C.muted }), tx(ix, yy + 85, 'Nhập họ tên không dấu như trên giấy tờ.', { size: 13, fill: C.muted })], fs));
  yy += h + 20;
  [fs, fh] = grid([['Họ', 'NGUYEN'], ['Tên đệm và tên', 'MINH ANH']], yy + 108);
  h = 108 + fh + 10;
  out.push(g('Thẻ khách phòng 1', card(x, yy, w, h), tx(ix, yy + 40, 'Khách ở phòng 1', { size: 20, w: 700 }), tx(ix, yy + 64, 'Deluxe Giường Đôi · 2 người lớn', { size: 13, fill: C.muted }), checkbox(ix, yy + 78, 'Tôi là khách lưu trú', true), fs));
  yy += h + 20;
  const [ta] = field(ix, yy + 84, w - (ix - x) * 2, '', 'Ví dụ: phòng tầng cao, nhận phòng muộn…', { h: 110, ph: true, multi: true, counter: '0/500' });
  out.push(g('Thẻ yêu cầu đặc biệt', card(x, yy, w, 216), tx(ix, yy + 40, 'Yêu cầu đặc biệt', { size: 20, w: 700 }), tx(ix, yy + 64, 'Không bắt buộc. Khách sạn sẽ cố gắng đáp ứng.', { size: 13, fill: C.muted }), ta));
  yy += 216 + 24;
  return [out.join(''), yy - y];
}
{
  const W = 1440, X = 120, b = [headerD(W, { user: true })];
  b.push(stepper(X, 96, 1200, 2), pageTitle(X, 222, 'Nhập thông tin đặt phòng', 'Kiểm tra kỹ họ tên theo giấy tờ tuỳ thân', 30));
  const [f, fh] = guestForm(X, 276, 760, 2); b.push(f);
  let y = 276 + fh;
  b.push(checkbox(X, y, 'Tôi đồng ý với Điều khoản đặt phòng và Chính sách huỷ của khách sạn', false, { size: 15 }));
  b.push(btn(X, y + 40, 'Quay lại', { kind: 'outline', icon: 'chevLeft' }), btn(X + 760, y + 40, 'Tiếp tục: Xác nhận', { right: true, h: 52 }));
  const [sm] = summaryBooking(904, 276, 416); b.push(sm);
  y += 160;
  b.push(footerD(W, y));
  save('04-dat-phong-nhap-thong-tin-desktop.svg', 'Đặt phòng — Nhập thông tin — Desktop 1440', 'Đặt phòng', W, y + 100, b.join('\n'));
}
{
  const W = 820, X = 24, CW = 772, b = [headerD(W, { user: true })];
  b.push(stepper(X, 92, CW, 2), pageTitle(X, 210, 'Nhập thông tin đặt phòng', null, 26));
  const [sc] = summaryCollapsed(X, 232, CW); b.push(sc);
  const [f, fh] = guestForm(X, 340, CW, 2); b.push(f);
  let y = 340 + fh;
  b.push(checkbox(X, y, 'Tôi đồng ý với Điều khoản đặt phòng và Chính sách huỷ của khách sạn', false), btn(X, y + 40, 'Quay lại', { kind: 'outline', icon: 'chevLeft' }), btn(X + CW, y + 40, 'Tiếp tục: Xác nhận', { right: true, h: 52 }));
  y += 150;
  b.push(footerD(W, y));
  save('04-dat-phong-nhap-thong-tin-ipad.svg', 'Đặt phòng — Nhập thông tin — iPad 820', 'Đặt phòng', W, y + 100, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  const [st] = stepperM(X, 76, CW, 2); b.push(st);
  const [sc] = summaryCollapsed(X, 152, CW); b.push(sc);
  const [f, fh] = guestForm(X, 256, CW, 1); b.push(f);
  let y = 256 + fh;
  b.push(checkbox(X, y, 'Tôi đồng ý với Điều khoản đặt phòng', false), tx(X + 28, y + 34, 'và Chính sách huỷ của khách sạn', { size: 14, fill: C.body }));
  y += 72;
  b.push(footerM(y)); y += 120;
  b.push(bottomBar(y, 'Tổng cộng · 3 đêm', '4.200.000 ₫', 'Tiếp tục')); y += 80;
  save('04-dat-phong-nhap-thong-tin-iphone.svg', 'Đặt phòng — Nhập thông tin — iPhone 390', 'Đặt phòng', 390, y, b.join('\n'));
}
function policyTimeline(x, y) {
  return g('Mốc chính sách huỷ', ln(x + 6, y + 10, x + 6, y + 54, C.line, 2), circ(x + 6, y + 8, 6, { fill: C.accent }), tx(x + 24, y + 13, 'Đến 23:59 ngày 18/01/2027', { size: 14, w: 700 }), tx(x + 24, y + 32, 'Huỷ miễn phí, hoàn 100%', { size: 13, fill: C.accentText }),
    circ(x + 6, y + 58, 6, { fill: C.danger }), tx(x + 24, y + 63, 'Từ 00:00 ngày 19/01/2027', { size: 14, w: 700 }), tx(x + 24, y + 82, 'Phí huỷ 100% (4.200.000 ₫)', { size: 13, fill: C.danger }));
}
function confirmCards(x, y, w, narrow) {
  const ix = x + 20, parts = []; let yy = y;
  if (narrow) {
    parts.push(g('Khách sạn và ngày ở', card(x, yy, w, 260), img(ix, yy + 16, w - 40, 120, { r: 12 }), tx(ix, yy + 166, 'Tên khách sạn', { size: 17, w: 700 }), stars(ix, yy + 176),
      tx(ix, yy + 214, 'Sơn Trà, Đà Nẵng', { size: 13, fill: C.body }), tx(ix, yy + 240, 'T4, 20/01 — T7, 23/01/2027 · 3 đêm', { size: 14, w: 700 })));
    yy += 276;
  } else { const [s, h] = hotelSummaryCard(x, yy, w); parts.push(s); yy += h + 20; }
  parts.push(g('Phòng và chính sách huỷ', card(x, yy, w, 220), tx(ix, yy + 38, 'Phòng và chính sách huỷ', { size: 18, w: 700 }), tx(ix, yy + 66, 'Deluxe Giường Đôi · 1 phòng · 2 người lớn', { size: 14, fill: C.body }),
    icon('coffee', ix, yy + 78, 16, C.body), tx(ix + 24, yy + 91, 'Bao gồm bữa sáng', { size: 14, fill: C.body }), policyTimeline(ix, yy + 112)));
  yy += 236;
  const info = [['Người đặt', 'NGUYEN MINH ANH'], ['Email', 'minhanh@example.com'], ['Số điện thoại', '0901 234 567'], ['Khách phòng 1', 'NGUYEN MINH ANH'], ['Yêu cầu đặc biệt', 'Phòng tầng cao']];
  const cols = narrow ? 1 : 2, ih = 64 + Math.ceil(info.length / cols) * 52;
  parts.push(g('Thông tin người đặt', card(x, yy, w, ih), tx(ix, yy + 38, 'Thông tin người đặt', { size: 18, w: 700 }), link(x + w - 20, yy + 38, 'Sửa', { anchor: 'end' }),
    info.map(([l, v], i) => { const cx = ix + (i % cols) * ((w - 40) / 2), cy = yy + 70 + Math.floor(i / cols) * 52; return g('Mục ' + l, tx(cx, cy, l, { size: 12, fill: C.muted }), tx(cx, cy + 22, v, { size: 15, w: 600 })); })));
  yy += ih + 16;
  parts.push(g('Thanh toán', card(x, yy, w, 150), tx(ix, yy + 38, 'Thanh toán', { size: 18, w: 700 }), icon('card', ix, yy + 54, 20, C.body), tx(ix + 30, yy + 69, 'Thẻ tín dụng (giả lập)', { size: 15, w: 600 }), sandboxNote(ix, yy + 82, w - 40)));
  yy += 166;
  return [parts.join(''), yy - y];
}
function confirmDesktop() {
  const W = 1440, X = 120, b = [headerD(W, { user: true })];
  b.push(stepper(X, 96, 1200, 3), pageTitle(X, 222, 'Kiểm tra và xác nhận', 'Vui lòng xem lại thông tin trước khi đặt phòng', 30));
  const [c, ch] = confirmCards(X, 276, 760); b.push(c);
  let y = 276 + ch + 8;
  b.push(btn(X, y, 'Quay lại', { kind: 'outline', icon: 'chevLeft' }), btn(X + 760, y, 'Xác nhận đặt phòng', { right: true, h: 52, size: 16 }));
  const [sm] = summaryBooking(904, 276, 416); b.push(sm);
  y += 120;
  b.push(footerD(W, y));
  return [b, y + 100];
}
{
  const [b, H] = confirmDesktop();
  save('05-dat-phong-xac-nhan-desktop.svg', 'Đặt phòng — Xác nhận — Desktop 1440', 'Đặt phòng', 1440, H, b.join('\n'));
  b.push(dialog(1440, 900, 520, 432, 'Giá phòng đã thay đổi', (x, y, w) => g('Nội dung',
    circ(x + 24, y + 26, 24, { fill: C.accentSoft }), icon('alert', x + 12, y + 14, 24, C.accent),
    tx(x + 64, y + 22, 'Khách sạn vừa cập nhật giá cho lựa chọn của bạn.', { size: 15, fill: C.body }), tx(x + 64, y + 44, 'Vui lòng xem lại trước khi tiếp tục.', { size: 15, fill: C.body }),
    rect(x, y + 72, w, 140, { r: 16, fill: C.surface2 }), priceRow(x + 20, y + 106, w - 40, 'Giá lúc tìm kiếm', '4.200.000 ₫', { fill: C.muted }), ln(x + w - 20 - tw('4.200.000 ₫', 14, 600), y + 101, x + w - 20, y + 101, C.muted),
    priceRow(x + 20, y + 144, w - 40, 'Giá mới', '4.480.000 ₫', { bold: true, size: 16, vsize: 20 }), priceRow(x + 20, y + 182, w - 40, 'Chênh lệch', '+280.000 ₫', { fill: C.danger }),
    icon('checkCircle', x, y + 230, 18, C.success), tx(x + 26, y + 244, 'Chính sách huỷ và bữa ăn: không thay đổi', { size: 14, fill: C.body }),
    btn(x, y + 288, 'Chọn phòng khác', { kind: 'outline' }), btn(x + w, y + 288, 'Đồng ý với giá mới', { right: true }))));
  save('05-dat-phong-hop-thoai-doi-gia-desktop.svg', 'Đặt phòng — Hộp thoại giá thay đổi — Desktop 1440', 'Đặt phòng', 1440, 900, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  const [st] = stepperM(X, 76, CW, 3); b.push(st);
  const [c, ch] = confirmCards(X, 152, CW, true); b.push(c);
  let y = 152 + ch;
  b.push(g('Chi tiết giá', card(X, y, CW, 150), priceRow(X + 20, y + 36, CW - 40, 'Giá phòng (3 đêm)', '3.818.182 ₫'), priceRow(X + 20, y + 64, CW - 40, 'Thuế và phí', '381.818 ₫'), divider(X + 20, y + 84, CW - 40), priceRow(X + 20, y + 120, CW - 40, 'Tổng cộng', '4.200.000 ₫', { bold: true, size: 16, vsize: 20 })));
  y += 190;
  b.push(footerM(y)); y += 120;
  b.push(bottomBar(y, 'Tổng cộng · 3 đêm', '4.200.000 ₫', 'Xác nhận đặt phòng')); y += 80;
  save('05-dat-phong-xac-nhan-iphone.svg', 'Đặt phòng — Xác nhận — iPhone 390', 'Đặt phòng', 390, y, b.join('\n'));
}

// =====================================================================
// 06 · ĐẶT THÀNH CÔNG / CHI TIẾT ĐƠN
// =====================================================================
function bookingDetailCards(x, y, w, narrow) {
  const ix = x + 20, parts = []; let yy = y;
  if (narrow) {
    parts.push(g('Khách sạn và ngày ở', card(x, yy, w, 150), img(ix, yy + 16, 96, 80, { r: 12 }), tx(ix + 112, yy + 38, 'Tên khách sạn', { size: 16, w: 700 }), stars(ix + 112, yy + 48), tx(ix + 112, yy + 86, 'Sơn Trà, Đà Nẵng', { size: 13, fill: C.body }),
      tx(ix, yy + 128, 'T4, 20/01 — T7, 23/01/2027 · 3 đêm', { size: 14, w: 700 })));
    yy += 166;
  } else { const [s, h] = hotelSummaryCard(x, yy, w); parts.push(s); yy += h + 20; }
  parts.push(g('Phòng', card(x, yy, w, 150), tx(ix, yy + 38, 'Phòng', { size: 18, w: 700 }), tx(ix, yy + 66, 'Deluxe Giường Đôi · 1 phòng · 2 người lớn', { size: 14, fill: C.body }),
    icon('coffee', ix, yy + 80, 16, C.body), tx(ix + 24, yy + 93, 'Bao gồm bữa sáng', { size: 14, fill: C.body }), tx(ix, yy + 124, 'Mã xác nhận khách sạn: HTL-558201', { size: 13, fill: C.muted })));
  yy += 166;
  parts.push(g('Chính sách huỷ', card(x, yy, w, 150), tx(ix, yy + 38, 'Chính sách huỷ', { size: 18, w: 700 }), policyTimeline(ix, yy + 58)));
  yy += 166;
  parts.push(g('Thông tin khách', card(x, yy, w, 150), tx(ix, yy + 38, 'Thông tin khách', { size: 18, w: 700 }), link(x + w - 20, yy + 38, 'Sửa thông tin', { anchor: 'end' }),
    tx(ix, yy + 72, 'NGUYEN MINH ANH', { size: 15, w: 600 }), tx(ix, yy + 98, 'minhanh@example.com', { size: 14, fill: C.body }), tx(ix, yy + 122, '0901 234 567', { size: 14, fill: C.body })));
  yy += 166;
  parts.push(g('Đánh giá kỳ nghỉ', card(x, yy, w, narrow ? 140 : 96), circ(ix + 22, yy + 48, 22, { fill: C.accentSoft }), icon('message', ix + 11, yy + 37, 22, C.accent),
    tx(ix + 58, yy + 44, 'Chia sẻ trải nghiệm của bạn', { size: 16, w: 700 }), tx(ix + 58, yy + 66, 'Mỗi đơn được viết một đánh giá', { size: 13, fill: C.muted }),
    narrow ? btn(ix, yy + 84, 'Viết đánh giá', { kind: 'outline', w: w - 40, icon: 'pencil' }) : btn(x + w - 20, yy + 26, 'Viết đánh giá', { kind: 'outline', right: true, icon: 'pencil' })));
  yy += (narrow ? 140 : 96) + 16;
  return [parts.join(''), yy - y];
}
function successBanner(x, y, w, narrow) {
  const h = narrow ? 168 : 120;
  return [g('Thông báo đặt phòng thành công', card(x, y, w, h, { fill: C.successSoft, stroke: 'none', r: 20 }), icon('checkCircle', x + 24, y + 28, 40, C.success),
    tx(x + 80, y + 52, 'Đặt phòng thành công!', { size: narrow ? 20 : 26, w: 800, fill: C.success }),
    tx(x + 80, y + 80, 'Mã đặt phòng VS-7F3K2Q', { size: 15, w: 700 }),
    narrow ? tx(x + 24, y + 112, 'Xác nhận đã gửi tới minhanh@example.com', { size: 13, fill: C.body }) : tx(x + 80 + tw('Mã đặt phòng VS-7F3K2Q', 15, 700) + 8, y + 80, '· Xác nhận đã gửi tới minhanh@example.com', { size: 15, fill: C.body }),
    narrow ? btn(x + 24, y + 124, 'Xem chuyến đi', { h: 36, size: 14, w: w - 48 }) : btn(x + w - 24, y + 38, 'Xem chuyến đi', { right: true })), h];
}
function bookingDesktop() {
  const W = 1440, X = 120, b = [headerD(W, { user: true, active: 'Chuyến đi' })];
  const [sb] = successBanner(X, 96, 1200); b.push(sb);
  b.push(g('Tiêu đề', tx(X, 280, 'Chi tiết đặt phòng', { size: 28, w: 800 }), tag(X + tw('Chi tiết đặt phòng', 28, 800) + 16, 260, 'Đã xác nhận', 'success', 'check')));
  const [c, ch] = bookingDetailCards(X, 304, 760); b.push(c);
  const rx = 904, rw = 416;
  b.push(g('Chi tiết thanh toán', card(rx, 304, rw, 196), tx(rx + 20, 342, 'Thanh toán', { size: 18, w: 700 }), priceRow(rx + 20, 376, rw - 40, 'Giá phòng (3 đêm)', '3.818.182 ₫'), priceRow(rx + 20, 402, rw - 40, 'Thuế và phí', '381.818 ₫'),
    divider(rx + 20, 420, rw - 40), priceRow(rx + 20, 454, rw - 40, 'Tổng cộng', '4.200.000 ₫', { bold: true, size: 16, vsize: 22 }), tx(rx + 20, 482, 'Thẻ tín dụng (giả lập) · Không trừ tiền thật', { size: 12, fill: C.muted })));
  b.push(g('Thao tác với đơn', card(rx, 520, rw, 168), tx(rx + 20, 558, 'Cần thay đổi?', { size: 18, w: 700 }), btn(rx + 20, 576, 'Sửa thông tin khách', { kind: 'outline', w: rw - 40, icon: 'pencil' }), btn(rx + 20, 628, 'Huỷ đặt phòng', { kind: 'dangerOutline', w: rw - 40, icon: 'x' })));
  const y = 304 + ch + 40;
  b.push(footerD(W, y));
  return [b, y + 100];
}
{
  const [b, H] = bookingDesktop();
  save('06-dat-phong-thanh-cong-desktop.svg', 'Đặt phòng thành công / Chi tiết đơn — Desktop 1440', 'Đặt phòng', 1440, H, b.join('\n'));
  b.push(dialog(1440, 900, 520, 432, 'Huỷ đặt phòng?', (x, y, w) => g('Nội dung',
    tx(x, y + 18, 'Tên khách sạn · 20/01 — 23/01/2027 · Mã VS-7F3K2Q', { size: 14, fill: C.body }),
    rect(x, y + 40, w, 132, { r: 16, fill: C.surface2 }), priceRow(x + 20, y + 76, w - 40, 'Phí huỷ dự kiến', '0 ₫', { fill: C.success, vsize: 16 }), priceRow(x + 20, y + 112, w - 40, 'Số tiền hoàn lại', '4.200.000 ₫', { bold: true, size: 15, vsize: 18 }),
    tx(x + 20, y + 152, 'Bạn đang trong thời gian huỷ miễn phí (đến 18/01/2027).', { size: 13, fill: C.accentText }),
    icon('alert', x, y + 196, 18, C.danger), tx(x + 26, y + 210, 'Thao tác này không thể hoàn tác.', { size: 14, fill: C.danger }),
    btn(x, y + 288, 'Giữ đặt phòng', { kind: 'outline' }), btn(x + w, y + 288, 'Xác nhận huỷ', { kind: 'danger', right: true }))));
  save('06-dat-phong-hop-thoai-huy-desktop.svg', 'Chi tiết đơn — Hộp thoại huỷ đặt phòng — Desktop 1440', 'Đặt phòng', 1440, 900, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  const [sb, sh] = successBanner(X, 76, CW, true); b.push(sb);
  let y = 76 + sh + 40;
  b.push(tx(X, y, 'Chi tiết đặt phòng', { size: 22, w: 800 }), tag(X, y + 14, 'Đã xác nhận', 'success', 'check'));
  y += 56;
  const [c, ch] = bookingDetailCards(X, y, CW, true); b.push(c); y += ch;
  b.push(g('Chi tiết thanh toán', card(X, y, CW, 150), priceRow(X + 20, y + 36, CW - 40, 'Giá phòng (3 đêm)', '3.818.182 ₫'), priceRow(X + 20, y + 64, CW - 40, 'Thuế và phí', '381.818 ₫'), divider(X + 20, y + 84, CW - 40), priceRow(X + 20, y + 120, CW - 40, 'Tổng cộng', '4.200.000 ₫', { bold: true, size: 16, vsize: 20 })));
  y += 166;
  b.push(btn(X, y, 'Huỷ đặt phòng', { kind: 'dangerOutline', w: CW, icon: 'x' })); y += 44 + 40;
  b.push(footerM(y));
  save('06-dat-phong-thanh-cong-iphone.svg', 'Đặt phòng thành công / Chi tiết đơn — iPhone 390', 'Đặt phòng', 390, y + 120, b.join('\n'));
}

// =====================================================================
// 07 · CHUYẾN ĐI · 08 · YÊU THÍCH · 09 · TÀI KHOẢN
// =====================================================================
const TABS = [['Sắp tới (2)', true], ['Đã hoàn thành (3)', false], ['Đã huỷ (1)', false]];
function tabs(x, y) {
  let tx0 = x; const parts = [];
  TABS.forEach(([l, on]) => { const w = tw(l, 14, 600) + 36; parts.push(rect(tx0, y, w, 40, { r: 20, fill: on ? C.ink : C.surface, stroke: on ? undefined : C.line }), tx(tx0 + w / 2, y + 25, l, { size: 14, w: 600, fill: on ? C.white : C.ink, anchor: 'middle' })); tx0 += w + 8; });
  return g('Tab trạng thái', parts);
}
const TRIPS = [{ code: 'VS-7F3K2Q', dates: 'T4, 20/01/2027 — T7, 23/01/2027 · 3 đêm', price: '4.200.000 ₫', left: 'Còn 28 ngày' }, { code: 'VS-3N6V8L', dates: 'T6, 12/02/2027 — CN, 14/02/2027 · 2 đêm', price: '2.650.000 ₫', left: 'Còn 51 ngày' }];
{
  const W = 1440, X = 120, b = [headerD(W, { user: true, active: 'Chuyến đi' })];
  b.push(pageTitle(X, 150, 'Chuyến đi của tôi', null), tabs(X, 176));
  TRIPS.forEach((t, i) => {
    const y = 244 + i * 176;
    b.push(g('Thẻ chuyến đi ' + t.code, card(X, y, 1200, 160), img(X + 16, y + 16, 200, 128, { r: 12 }), tx(X + 240, y + 46, 'Tên khách sạn', { size: 18, w: 700 }), tx(X + 240, y + 68, 'Sơn Trà, Đà Nẵng', { size: 14, fill: C.muted }),
      icon('calendar', X + 240, y + 84, 18, C.body), tx(X + 266, y + 98, t.dates, { size: 15, w: 600 }), tx(X + 240, y + 128, `1 phòng · 2 người lớn · Mã ${t.code}`, { size: 13, fill: C.muted }),
      tag(X + 1176 - tagW('Đã xác nhận', true) - tagW(t.left) - 8, y + 24, 'Đã xác nhận', 'success', 'check'), tag(X + 1176 - tagW(t.left), y + 24, t.left, 'accent'),
      tx(X + 1176, y + 92, t.price, { size: 20, w: 800, anchor: 'end' }), btn(X + 1176, y + 104, 'Xem chi tiết', { kind: 'outline', h: 40, size: 14, right: true })));
  });
  b.push(tx(X, 616, 'Danh sách đơn gắn với tài khoản của bạn; chi tiết từng đơn lấy trực tiếp từ hệ thống đặt phòng.', { size: 13, fill: C.muted }));
  b.push(footerD(W, 680));
  save('07-chuyen-di-desktop.svg', 'Chuyến đi của tôi — Desktop 1440', 'Tài khoản', W, 780, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  b.push(pageTitle(X, 104, 'Chuyến đi của tôi', null, 24), tabs(X, 124));
  let y = 184;
  TRIPS.forEach((t) => {
    b.push(g('Thẻ chuyến đi ' + t.code, card(X, y, CW, 330), img(X + 16, y + 16, CW - 32, 140, { r: 12 }), tag(X + 28, y + 28, 'Đã xác nhận', 'success', 'check'),
      tx(X + 16, y + 186, 'Tên khách sạn', { size: 17, w: 700 }), tx(X + 16, y + 208, 'Sơn Trà, Đà Nẵng · ' + t.left, { size: 13, fill: C.muted }), icon('calendar', X + 16, y + 222, 16, C.body), tx(X + 40, y + 235, t.dates.replace('/2027', ''), { size: 13, w: 600 }),
      tx(X + 16, y + 258, `Mã ${t.code}`, { size: 13, fill: C.muted }), tx(X + CW - 16, y + 258, t.price, { size: 17, w: 800, anchor: 'end' }), btn(X + 16, y + 272, 'Xem chi tiết', { kind: 'outline', w: CW - 32, h: 42 })));
    y += 346;
  });
  y += 24;
  b.push(footerM(y));
  save('07-chuyen-di-iphone.svg', 'Chuyến đi của tôi — iPhone 390', 'Tài khoản', 390, y + 120, b.join('\n'));
}
{
  const W = 1440, X = 120, b = [headerD(W, { user: true, active: 'Yêu thích' })];
  b.push(pageTitle(X, 150, 'Yêu thích', '6 khách sạn đã lưu'));
  const data = [...HOTELS, HOTELS[0], HOTELS[2]];
  data.forEach((d, i) => b.push(hotelCardV(X + (i % 4) * 305, 204 + Math.floor(i / 4) * 352, 285, d, { imgH: 180, liked: true, id: 'Thẻ khách sạn ' + (i + 1) })[0]));
  b.push(footerD(W, 960));
  save('08-yeu-thich-desktop.svg', 'Yêu thích — Desktop 1440', 'Tài khoản', W, 1060, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  b.push(pageTitle(X, 104, 'Yêu thích', null, 24), tx(X, 130, '6 khách sạn đã lưu', { size: 14, fill: C.body }));
  let y = 152;
  HOTELS.slice(0, 2).forEach((d, i) => { const [s, h] = hotelCardV(X, y, CW, d, { imgH: 190, liked: true, id: 'Thẻ khách sạn ' + (i + 1) }); b.push(s); y += h + 16; });
  y += 24;
  b.push(footerM(y));
  save('08-yeu-thich-iphone.svg', 'Yêu thích — iPhone 390', 'Tài khoản', 390, y + 120, b.join('\n'));
}
const PROFILE = [['Họ và tên', 'Nguyễn Minh Anh', {}], ['Email', 'minhanh@example.com', { disabled: true, hint: 'Email dùng để đăng nhập, không đổi được' }], ['Số điện thoại', '0901 234 567', {}], ['Ngày sinh', '15/08/1998', { iconR: 'calendar' }], ['Quốc tịch', 'Việt Nam (VN)', { iconR: 'chevDown', hint: 'Dùng để hiển thị giá phù hợp với bạn' }]];
{
  const W = 1440, X = 120, b = [headerD(W, { user: true })];
  b.push(pageTitle(X, 150, 'Tài khoản', null));
  const menu = [['user', 'Hồ sơ', true], ['lock', 'Đổi mật khẩu'], ['calendar', 'Chuyến đi'], ['heart', 'Yêu thích']];
  b.push(g('Menu tài khoản', card(X, 180, 280, 420), avatar(X + 140, 236, 36, 'Minh Anh'), tx(X + 140, 300, 'Nguyễn Minh Anh', { size: 17, w: 700, anchor: 'middle' }), tx(X + 140, 322, 'minhanh@example.com', { size: 13, fill: C.muted, anchor: 'middle' }), divider(X + 20, 344, 240),
    menu.map(([ic, l, on], i) => g('Mục ' + l, on ? rect(X + 12, 356 + i * 48, 256, 44, { r: 22, fill: C.ink }) : '', icon(ic, X + 32, 368 + i * 48, 20, on ? C.white : C.body), tx(X + 64, 383 + i * 48, l, { size: 15, w: on ? 600 : 500, fill: on ? C.white : C.body }))),
    divider(X + 20, 552, 240), icon('logout', X + 32, 564, 20, C.danger), tx(X + 64, 579, 'Đăng xuất', { size: 15, fill: C.danger })));
  const rx = 424, rw = 896;
  b.push(g('Ảnh đại diện', card(rx, 180, rw, 140), circ(rx + 72, 250, 44, { fill: C.img }), icon('user', rx + 52, 230, 40, C.imgLine), circ(rx + 104, 282, 14, { fill: C.ink }), icon('camera', rx + 96, 274, 16, C.white),
    tx(rx + 140, 236, 'Ảnh đại diện', { size: 18, w: 700 }), tx(rx + 140, 260, 'JPG, PNG hoặc WEBP, tối đa 2 MB. Ảnh được xem trước và nén trước khi lưu.', { size: 13, fill: C.muted }),
    btn(rx + rw - 24, 228, 'Chọn ảnh', { kind: 'outline', right: true, icon: 'camera' })));
  const fw = (rw - 48 - 16) / 2, fp = [];
  let fy = 404;
  for (let i = 0; i < PROFILE.length; i += 2) {
    let rh = 0;
    PROFILE.slice(i, i + 2).forEach(([l, v, o], k) => { const [s, h] = field(rx + 24 + k * (fw + 16), fy, fw, l, v, o); fp.push(s); rh = Math.max(rh, h); });
    fy += rh + 14;
  }
  b.push(g('Thông tin cá nhân', card(rx, 340, rw, fy - 340 + 72), tx(rx + 24, 380, 'Thông tin cá nhân', { size: 18, w: 700 }), fp, btn(rx + rw - 24, fy + 4, 'Lưu thay đổi', { right: true })));
  fy += 92;
  const pw = (rw - 48 - 32) / 3;
  b.push(g('Đổi mật khẩu', card(rx, fy, rw, 214), tx(rx + 24, fy + 40, 'Đổi mật khẩu', { size: 18, w: 700 }),
    ['Mật khẩu hiện tại', 'Mật khẩu mới', 'Xác nhận mật khẩu mới'].map((l, i) => field(rx + 24 + i * (pw + 16), fy + 64, pw, l, '••••••••', { iconR: 'eye' })[0]),
    tx(rx + 24, fy + 164, '8–32 ký tự, có chữ hoa, chữ thường và số', { size: 13, fill: C.muted }), btn(rx + rw - 24, fy + 144, 'Đổi mật khẩu', { kind: 'outline', right: true })));
  fy += 214 + 60;
  b.push(footerD(W, fy));
  save('09-tai-khoan-desktop.svg', 'Tài khoản — Desktop 1440', 'Tài khoản', W, fy + 100, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  b.push(pageTitle(X, 104, 'Tài khoản', null, 24));
  b.push(g('Hồ sơ tóm tắt', card(X, 124, CW, 104), avatar(X + 52, 176, 32, 'Minh Anh'), circ(X + 78, 202, 12, { fill: C.ink }), icon('camera', X + 71, 195, 14, C.white),
    tx(X + 100, 170, 'Nguyễn Minh Anh', { size: 17, w: 700 }), tx(X + 100, 192, 'minhanh@example.com', { size: 13, fill: C.muted }), link(X + 100, 214, 'Đổi ảnh đại diện', { size: 13 })));
  b.push(g('Chuyển tab', rect(X, 244, CW, 44, { r: 22, fill: C.surface, stroke: C.line }), rect(X + 4, 248, CW / 2 - 4, 36, { r: 18, fill: C.ink }), tx(X + CW / 4, 271, 'Hồ sơ', { size: 14, w: 600, fill: C.white, anchor: 'middle' }), tx(X + (CW * 3) / 4, 271, 'Mật khẩu', { size: 14, w: 600, anchor: 'middle' })));
  let y = 308;
  PROFILE.forEach(([l, v, o]) => { const [s, h] = field(X, y, CW, l, v, o); b.push(s); y += h + 14; });
  b.push(btn(X, y + 4, 'Lưu thay đổi', { w: CW })); y += 48 + 32;
  b.push(g('Đăng xuất', icon('logout', X, y, 20, C.danger), tx(X + 30, y + 15, 'Đăng xuất', { size: 15, w: 600, fill: C.danger }))); y += 52;
  b.push(footerM(y));
  save('09-tai-khoan-iphone.svg', 'Tài khoản — iPhone 390', 'Tài khoản', 390, y + 120, b.join('\n'));
}

// =====================================================================
// 10 · ĐĂNG NHẬP · 11 · ĐĂNG KÝ
// =====================================================================
function demoBox(x, y, w) {
  const wide = w > 400, rh = wide ? 36 : 52;
  const row = (yy, role, mail, pass) => g('Tài khoản demo ' + role, tag(x + 16, yy, role, role === 'ADMIN' ? 'dark' : 'accent'),
    wide ? tx(x + 82, yy + 17, `${mail} · ${pass}`, { size: 13, fill: C.body }) : [tx(x + 82, yy + 17, mail, { size: 13, fill: C.body }), tx(x + 82, yy + 36, 'Mật khẩu: ' + pass, { size: 12, fill: C.muted })],
    link(x + w - 16, yy + 17, 'Dùng', { anchor: 'end', size: 13 }));
  return g('Tài khoản demo', rect(x, y, w, 52 + rh * 2, { r: 16, fill: C.surface2 }), tx(x + 16, y + 30, 'Tài khoản demo cho hội đồng', { size: 14, w: 700 }),
    row(y + 46, 'USER', 'user@vivustay.demo', 'Demo@1234'), row(y + 46 + rh, 'ADMIN', 'admin@vivustay.demo', 'Admin@1234'));
}
function authHero(x, y, w, h, title, text) {
  return g('Ảnh minh hoạ', img(x, y, w, h, { r: 24 }), card(x + 24, y + h - 140, w - 48, 116, { r: 20, stroke: 'none' }), tx(x + 48, y + h - 96, title, { size: 22, w: 800 }), para(x + 48, y + h - 84, text, w - 96, { size: 14, lh: 22 })[0]);
}
{
  const W = 1440, X = 120, b = [headerD(W)];
  b.push(authHero(X, 100, 560, 640, 'Chào mừng trở lại', 'Đăng nhập để xem chuyến đi, lưu khách sạn yêu thích và đặt phòng nhanh hơn.'));
  const fx = 720, fw = 600, ix = fx + 56, iw = fw - 112;
  const [f1] = field(ix, 236, iw, 'Email', 'ban@example.com', { ph: true, iconL: 'mail' });
  const [f2] = field(ix, 322, iw, 'Mật khẩu', '••••••••', { iconR: 'eye' });
  b.push(g('Form đăng nhập', card(fx, 100, fw, 640, { r: 24 }), tx(ix, 168, 'Đăng nhập', { size: 30, w: 800 }), tx(ix, 198, 'Chưa có tài khoản? ', { size: 15, fill: C.body }), link(ix + tw('Chưa có tài khoản? ', 15), 198, 'Đăng ký ngay', { size: 15 }),
    f1, f2, btn(ix, 424, 'Đăng nhập', { w: iw, h: 52 }), demoBox(ix, 504, iw)));
  b.push(footerD(W, 800));
  save('10-dang-nhap-desktop.svg', 'Đăng nhập — Desktop 1440', 'Tài khoản', W, 900, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  b.push(pageTitle(X, 112, 'Đăng nhập', null, 28), tx(X, 140, 'Chưa có tài khoản? ', { size: 15, fill: C.body }), link(X + tw('Chưa có tài khoản? ', 15), 140, 'Đăng ký ngay', { size: 15 }));
  b.push(field(X, 168, CW, 'Email', 'ban@example.com', { ph: true, iconL: 'mail' })[0], field(X, 254, CW, 'Mật khẩu', '••••••••', { iconR: 'eye' })[0], btn(X, 352, 'Đăng nhập', { w: CW, h: 52 }), demoBox(X, 428, CW));
  b.push(footerM(600));
  save('10-dang-nhap-iphone.svg', 'Đăng nhập — iPhone 390', 'Tài khoản', 390, 720, b.join('\n'));
}
const REG = [['Họ và tên', 'Nguyễn Minh Anh', {}], ['Email', 'minhanh@example.com', {}], ['Số điện thoại', '0901 234 567', {}], ['Mật khẩu', '••••••••••', { iconR: 'eye', hint: '8–32 ký tự, có chữ hoa, chữ thường và số' }], ['Xác nhận mật khẩu', '••••••••••', { iconR: 'eye' }]];
{
  const W = 1440, X = 120, b = [headerD(W)];
  const fx = 720, fw = 600, ix = fx + 56, iw = fw - 112;
  let y = 228; const fs = [];
  REG.forEach(([l, v, o]) => { const [s, h] = field(ix, y, iw, l, v, o); fs.push(s); y += h + 14; });
  b.push(authHero(X, 100, 560, y + 120 - 100, 'Tạo tài khoản Vivu Stay', 'Lưu khách sạn yêu thích, quản lý chuyến đi và viết đánh giá sau kỳ nghỉ.'));
  b.push(g('Form đăng ký', card(fx, 100, fw, y + 120 - 100, { r: 24 }), tx(ix, 168, 'Đăng ký', { size: 30, w: 800 }), tx(ix, 198, 'Đã có tài khoản? ', { size: 15, fill: C.body }), link(ix + tw('Đã có tài khoản? ', 15), 198, 'Đăng nhập', { size: 15 }),
    fs, btn(ix, y + 12, 'Tạo tài khoản', { w: iw, h: 52 })));
  y += 180;
  b.push(footerD(W, y));
  save('11-dang-ky-desktop.svg', 'Đăng ký — Desktop 1440', 'Tài khoản', W, y + 100, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM()];
  b.push(pageTitle(X, 112, 'Đăng ký', null, 28), tx(X, 140, 'Đã có tài khoản? ', { size: 15, fill: C.body }), link(X + tw('Đã có tài khoản? ', 15), 140, 'Đăng nhập', { size: 15 }));
  b.push(g('Thông báo lỗi tổng', rect(X, 164, CW, 52, { r: 12, fill: C.dangerSoft }), icon('alert', X + 14, 180, 20, C.danger), tx(X + 44, 195, 'Vui lòng sửa 4 lỗi bên dưới', { size: 14, w: 600, fill: C.danger })));
  const ERR = [['Họ và tên', 'Nguyễn Minh Anh', {}], ['Email', 'minhanh@example.com', { error: 'Email này đã được đăng ký' }], ['Số điện thoại', '0901 234 56', { error: 'Gồm 0 hoặc +84 và 9 chữ số' }],
    ['Mật khẩu', '••••••', { iconR: 'eye', error: '8–32 ký tự, có chữ hoa, chữ thường và số' }], ['Xác nhận mật khẩu', '•••••••', { iconR: 'eye', error: 'Mật khẩu xác nhận không khớp' }]];
  let y = 236;
  ERR.forEach(([l, v, o]) => { const [s, h] = field(X, y, CW, l, v, o); b.push(s); y += h + 14; });
  b.push(btn(X, y + 4, 'Tạo tài khoản', { w: CW, h: 52 })); y += 56 + 40;
  b.push(footerM(y));
  save('11-dang-ky-loi-validation-iphone.svg', 'Đăng ký — Lỗi validation — iPhone 390', 'Tài khoản', 390, y + 120, b.join('\n'));
}

// =====================================================================
// 12 · ADMIN DASHBOARD · 13 · BẢNG QUẢN LÝ
// =====================================================================
const bookingCols = [{ t: 'Mã đơn', w: 150 }, { t: 'Khách', w: 220 }, { t: 'Khách sạn', w: 250 }, { t: 'Ngày nhận', w: 160 }, { t: 'Tổng tiền', w: 170 }, { t: 'Trạng thái', w: 178 }];
const bookingRows = BOOKINGS.map((r) => [...r.slice(0, 5), chipCell(r[5], STATUS[r[5]])]);
{
  const W = 1440, H = 1100, CX = 280, CW = 1128, b = [sidebar(H, 'Dashboard')];
  b.push(pageTitle(CX, 64, 'Dashboard', 'Số liệu từ Mock API và LiteAPI (sandbox)', 28), btn(CX + CW - 190, 36, 'Khôi phục dữ liệu mẫu', { kind: 'soft', right: true, icon: 'refresh', h: 40, size: 14 }), adminUser(CX + CW, 36));
  STATS.forEach(([ic, l, v, d], i) => b.push(statCard(CX + i * 288, 120, 264, ic, l, v, d)));
  b.push(g('Biểu đồ đơn theo ngày', card(CX, 264, 744, 340), tx(CX + 24, 302, 'Đơn đặt phòng theo ngày', { size: 18, w: 700 }), btn(CX + 720, 278, '14 ngày qua', { kind: 'soft', h: 36, size: 13, right: true }), barChart(CX + 24, 340, 696, 220, CHART)));
  const sx = CX + 768, sw = 360;
  const dest = [['Đà Nẵng', 118], ['Hà Nội', 74], ['Phú Quốc', 51], ['Đà Lạt', 38]];
  b.push(g('Điểm đến nhiều đơn', card(sx, 264, sw, 340), tx(sx + 24, 302, 'Điểm đến nhiều đơn nhất', { size: 18, w: 700 }),
    dest.map(([l, v], i) => g('Điểm đến ' + l, tx(sx + 24, 348 + i * 58, l, { size: 14, fill: C.body }), tx(sx + sw - 24, 348 + i * 58, String(v) + ' đơn', { size: 14, w: 700, anchor: 'end' }), rect(sx + 24, 360 + i * 58, sw - 48, 8, { r: 4, fill: C.surface2 }), rect(sx + 24, 360 + i * 58, ((sw - 48) * v) / 118, 8, { r: 4, fill: C.accent })))));
  const [t, th] = table(CX, 692, CW, bookingCols, bookingRows);
  b.push(g('Đơn gần đây', card(CX, 628, CW, 64 + th + 8), tx(CX + 24, 668, 'Đơn đặt phòng gần đây', { size: 18, w: 700 }), link(CX + CW - 24, 668, 'Xem tất cả', { anchor: 'end' }), t));
  save('12-admin-dashboard-desktop.svg', 'Admin — Dashboard — Desktop 1440', 'Admin', W, H, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM({ admin: true })];
  b.push(pageTitle(X, 104, 'Dashboard', null, 24));
  STATS.forEach(([ic, l, v, d], i) => { const x = X + (i % 2) * 187, y = 124 + Math.floor(i / 2) * 124; b.push(g('Thẻ số liệu ' + l, card(x, y, 171, 110), circ(x + 32, y + 32, 16, { fill: C.accentSoft }), icon(ic, x + 24, y + 24, 16, C.accent), tx(x + 16, y + 74, v, { size: 22, w: 800 }), tx(x + 16, y + 96, l, { size: 12, fill: C.body }))); });
  b.push(g('Biểu đồ đơn theo ngày', card(X, 384, CW, 280), tx(X + 16, 418, 'Đơn theo ngày', { size: 16, w: 700 }), tx(X + CW - 16, 418, '14 ngày qua', { size: 13, fill: C.muted, anchor: 'end' }), barChart(X + 8, 444, CW - 24, 170, CHART)));
  b.push(tx(X, 712, 'Đơn gần đây', { size: 18, w: 700 }), link(X + CW, 712, 'Xem tất cả', { anchor: 'end' }));
  let y = 728;
  BOOKINGS.slice(0, 3).forEach((r) => { b.push(g('Thẻ đơn ' + r[0], card(X, y, CW, 96), tx(X + 16, y + 30, r[0], { size: 15, w: 700 }), tag(X + CW - 16 - tagW(r[5]), y + 14, r[5], STATUS[r[5]]), tx(X + 16, y + 54, `${r[1]} · ${r[2]}`, { size: 13, fill: C.body }), tx(X + 16, y + 78, 'Nhận phòng ' + r[3], { size: 13, fill: C.muted }), tx(X + CW - 16, y + 78, r[4], { size: 15, w: 800, anchor: 'end' }))); y += 108; });
  y += 32;
  save('12-admin-dashboard-iphone.svg', 'Admin — Dashboard — iPhone 390', 'Admin', 390, y, b.join('\n'));
}
const userCols = [{ t: 'Người dùng', w: 330 }, { t: 'Số điện thoại', w: 170 }, { t: 'Vai trò', w: 130 }, { t: 'Trạng thái', w: 160 }, { t: 'Ngày tạo', w: 160 }, { t: 'Thao tác', w: 178 }];
const userRows = USERS.map(([name, mail, phone, role, st, date]) => [
  (x, y) => g('Người dùng ' + name, avatar(x + 18, y + 32, 18, name), tx(x + 48, y + 28, name, { size: 14, w: 600 }), tx(x + 48, y + 46, mail, { size: 12, fill: C.muted })),
  phone, chipCell(role, role === 'ADMIN' ? 'dark' : 'neutral'), chipCell(st, STATUS[st]), date,
  (x, y) => g('Thao tác', [['pencil', 'Sửa'], [st === 'Đã khoá' ? 'lock' : 'lock', st === 'Đã khoá' ? 'Mở khoá' : 'Khoá'], ['trash', 'Xoá']].map(([ic, l], i) => g('Nút ' + l, circ(x + 16 + i * 44, y + 32, 16, { fill: C.surface, stroke: C.line }), icon(ic, x + 8 + i * 44, y + 24, 16, ic === 'trash' ? C.danger : C.body)))),
]);
function usersDesktop() {
  const W = 1440, H = 900, CX = 280, CW = 1128, b = [sidebar(H, 'Người dùng')];
  b.push(pageTitle(CX, 64, 'Người dùng', '128 tài khoản', 28), btn(CX + CW, 36, 'Thêm người dùng', { right: true, icon: 'plus' }));
  b.push(g('Thanh công cụ', field(CX, 112, 360, '', 'Tìm theo tên hoặc email', { iconL: 'search', ph: true, h: 44 })[0], field(CX + 376, 112, 200, '', 'Vai trò: Tất cả', { iconR: 'chevDown', h: 44 })[0], field(CX + 592, 112, 220, '', 'Trạng thái: Tất cả', { iconR: 'chevDown', h: 44 })[0]));
  const [t, th] = table(CX, 176, CW, userCols, userRows, { rowH: 64, roundTop: true });
  b.push(g('Bảng người dùng', card(CX, 176, CW, th + 64), t, divider(CX, 176 + th, CW), tx(CX + 24, 176 + th + 38, 'Hiển thị 1–8 trên 128', { size: 14, fill: C.body }),
    g('Phân trang', ['‹', '1', '2', '3', '…', '16', '›'].map((p, i) => { const x = CX + CW - 24 - (7 - i) * 44; return g('Trang ' + p, circ(x + 18, 176 + th + 32, 18, { fill: p === '1' ? C.ink : C.surface, stroke: p === '1' || p === '…' ? undefined : C.line }), tx(x + 18, 176 + th + 37, p, { size: 14, w: 600, fill: p === '1' ? C.white : C.ink, anchor: 'middle' })); }))));
  const ty = H - 80; b.push(g('Thông báo (toast)', card(CX + CW - 340, ty, 340, 56, { r: 14 }), icon('checkCircle', CX + CW - 324, ty + 18, 20, C.success), tx(CX + CW - 294, ty + 33, 'Đã khoá tài khoản Trần Văn Bình', { size: 14, w: 600 }), icon('x', CX + CW - 34, ty + 20, 16, C.muted)));
  return [b, H];
}
{
  const [b, H] = usersDesktop();
  save('13-admin-bang-quan-ly-desktop.svg', 'Admin — Bảng quản lý (Người dùng) — Desktop 1440', 'Admin', 1440, H, b.join('\n'));
  b.push(dialog(1440, H, 560, 572, 'Thêm người dùng', (x, y, w) => {
    const parts = []; let yy = y;
    [['Họ và tên', 'Nhập họ và tên', { ph: true }], ['Email', 'ban@example.com', { ph: true }], ['Số điện thoại', '0901 234 567', { ph: true }], ['Mật khẩu', '••••••••', { iconR: 'eye' }]].forEach(([l, v, o]) => { const [s, h] = field(x, yy, w, l, v, o); parts.push(s); yy += h + 12; });
    parts.push(tx(x, yy + 14, 'Vai trò', { size: 13, w: 600, fill: C.body }), radio(x, yy + 28, 'USER', true), radio(x + 120, yy + 28, 'ADMIN', false));
    parts.push(btn(x + w - btnW('Lưu') - 12, yy + 80, 'Huỷ', { kind: 'outline', right: true }), btn(x + w, yy + 80, 'Lưu', { right: true }));
    return g('Form người dùng', parts);
  }));
  save('13-admin-hop-thoai-them-sua-desktop.svg', 'Admin — Modal thêm/sửa — Desktop 1440', 'Admin', 1440, H, b.join('\n'));
}
{
  const X = 16, CW = 358, b = [headerM({ admin: true })];
  b.push(pageTitle(X, 104, 'Người dùng', null, 24), tx(X, 128, '128 tài khoản', { size: 14, fill: C.body }), g('Nút thêm', circ(X + CW - 22, 100, 22, { fill: C.ink }), icon('plus', X + CW - 32, 90, 20, C.white)));
  b.push(field(X, 148, CW, '', 'Tìm theo tên hoặc email', { iconL: 'search', ph: true, h: 44 })[0]);
  b.push(g('Bộ lọc nhanh', btn(X, 204, 'Vai trò: Tất cả', { kind: 'soft', h: 36, size: 13, pad: 14 }), btn(X + btnW('Vai trò: Tất cả', { size: 13, pad: 14 }) + 8, 204, 'Trạng thái: Tất cả', { kind: 'soft', h: 36, size: 13, pad: 14 })));
  let y = 256;
  USERS.slice(0, 4).forEach(([name, mail, phone, role, st]) => {
    b.push(g('Thẻ người dùng ' + name, card(X, y, CW, 104), avatar(X + 36, y + 36, 20, name), tx(X + 68, y + 32, name, { size: 15, w: 700 }), tx(X + 68, y + 52, mail, { size: 12, fill: C.muted }),
      g('Nút thao tác', circ(X + CW - 30, y + 32, 16, { fill: C.surface, stroke: C.line }), icon('more', X + CW - 40, y + 22, 20, C.body)),
      tag(X + 68, y + 66, role, role === 'ADMIN' ? 'dark' : 'neutral'), tag(X + 68 + tagW(role) + 8, y + 66, st, STATUS[st]), tx(X + CW - 16, y + 83, phone, { size: 13, fill: C.body, anchor: 'end' })));
    y += 116;
  });
  b.push(g('Phân trang', btn(X, y + 8, 'Trước', { kind: 'soft', h: 40, size: 14, icon: 'chevLeft' }), tx(X + CW / 2, y + 33, 'Trang 1 / 16', { size: 14, w: 600, anchor: 'middle' }), btn(X + CW, y + 8, 'Sau', { kind: 'soft', h: 40, size: 14, right: true })));
  y += 88;
  save('13-admin-bang-quan-ly-iphone.svg', 'Admin — Bảng quản lý (Người dùng) — iPhone 390', 'Admin', 390, y, b.join('\n'));
}

// =====================================================================
// 14 · 404 / LỖI CHUNG
// =====================================================================
function stateCenter(cx, y, w, o) {
  return g(o.id, o.big ? tx(cx, y + 110, o.big, { size: o.bigSize ?? 120, w: 800, fill: C.accent, anchor: 'middle' }) : g('Vòng biểu tượng', circ(cx, y + 48, 48, { fill: o.soft ?? C.accentSoft }), icon(o.icon, cx - 24, y + 24, 48, o.color ?? C.accent)),
    tx(cx, y + (o.big ? 170 : 136), o.title, { size: o.tsize ?? 28, w: 800, anchor: 'middle' }), para(cx, y + (o.big ? 186 : 152), o.text, w, { size: 15, anchor: 'middle' })[0],
    o.small ? tx(cx, y + (o.big ? 300 : 266), o.small, { size: 12, fill: C.muted, anchor: 'middle' }) : '');
}
{
  const W = 1440, b = [headerD(W)];
  b.push(stateCenter(720, 160, 520, { id: 'Thông báo 404', big: '404', title: 'Không tìm thấy trang', text: 'Trang bạn tìm không tồn tại hoặc đã được di chuyển.' }));
  b.push(btn(712, 420, 'Về trang chủ', { right: true, icon: 'home' }), btn(728, 420, 'Tìm khách sạn', { kind: 'outline', icon: 'search' }));
  b.push(footerD(W, 600));
  save('14-loi-404-desktop.svg', '404 — Desktop 1440', 'Khách', W, 700, b.join('\n'));
}
{
  const b = [headerM()];
  b.push(stateCenter(195, 120, 320, { id: 'Thông báo 404', big: '404', bigSize: 88, title: 'Không tìm thấy trang', tsize: 22, text: 'Trang bạn tìm không tồn tại hoặc đã được di chuyển.' }));
  b.push(btn(16, 380, 'Về trang chủ', { w: 358, icon: 'home' }), btn(16, 436, 'Tìm khách sạn', { kind: 'outline', w: 358, icon: 'search' }));
  b.push(footerM(560));
  save('14-loi-404-iphone.svg', '404 — iPhone 390', 'Khách', 390, 680, b.join('\n'));
}
{
  const W = 1440, b = [headerD(W)];
  b.push(card(440, 130, 560, 400, { r: 24 }), stateCenter(720, 160, 460, { id: 'Thông báo lỗi kết nối', icon: 'wifiOff', soft: C.dangerSoft, color: C.danger, title: 'Không thể kết nối', tsize: 26,
    text: 'Kiểm tra kết nối mạng rồi thử lại. Nếu lỗi vẫn tiếp diễn, máy chủ có thể đang bảo trì.' }));
  b.push(btn(712, 386, 'Thử lại', { right: true, icon: 'refresh' }), btn(728, 386, 'Về trang chủ', { kind: 'outline' }), tx(720, 480, 'Mã lỗi: 503 · 23/12/2026 14:32', { size: 12, fill: C.muted, anchor: 'middle' }));
  b.push(footerD(W, 600));
  save('14-loi-chung-desktop.svg', 'Lỗi chung — Desktop 1440', 'Khách', W, 700, b.join('\n'));
}

// ---------- Trang xem nhanh ----------
const groups = ['Khách', 'Đặt phòng', 'Tài khoản', 'Admin'];
const html = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>Vivu Stay — Wireframe SVG</title>
<style>
body{margin:0;font-family:${FONT};background:${C.page};color:${C.ink}}
header{padding:32px 40px 8px}h1{margin:0;font-size:28px}p{color:${C.body};margin:6px 0 0}
section{padding:16px 40px 32px}h2{font-size:20px;margin:16px 0 12px}
.grid{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start}
figure{margin:0;background:${C.surface};border:1px solid ${C.line};border-radius:16px;padding:12px}
figure img{display:block;border-radius:8px;border:1px solid ${C.line}}
figcaption{font-size:13px;margin-top:8px}figcaption a{color:${C.accent}}
</style></head><body>
<header><h1>Vivu Stay — Wireframe SVG</h1><p>${files.length} khung · tone xanh nhạt · Kết quả tìm kiếm nằm trong file Figma. Kéo từng file SVG vào Figma để chỉnh tiếp.</p></header>
${groups.map((gr) => `<section><h2>${gr}</h2><div class="grid">${files.filter((f) => f.group === gr).map((f) => `<figure><img src="${f.name}" width="${Math.round(f.w * (f.w > 800 ? 0.3 : 0.5))}" alt="${esc(f.title)}"><figcaption><a href="${f.name}">${esc(f.title)}</a></figcaption></figure>`).join('')}</div></section>`).join('\n')}
</body></html>
`;
writeFileSync(join(OUT, 'index.html'), html);
console.log(`Đã tạo ${files.length} file SVG + index.html trong ${OUT}`);
