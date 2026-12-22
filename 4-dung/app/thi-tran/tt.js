// Thị Trấn Hello – bản đồ đi dạo (bản thử 2).
// Bé đi lòng vòng tự do trong 1 thị trấn lớn; chạm gì cũng phản ứng + nói từ tiếng Anh; gặp người thì nói chuyện ngắn, làm việc giúp.
// Dữ liệu: the-gioi.js (TT: bản đồ, vật, người, nhiệm vụ), loi.js (TT_LOI: câu nói, giọng), am-thanh/danh-sach.js (TT_AM).
// Dùng chung hồ sơ + sổ ôn từ + nhật ký với app Bé Học Tiếng Anh.
(function () {
"use strict";
const TT = window.TT, L = window.TT_LOI, AM = window.TT_AM || {};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ngu = ms => new Promise(r => setTimeout(r, ms));
const tron = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
const ngauNhien = (a, b) => a + Math.random() * (b - a);

// ================= Hồ sơ (chung với app cũ) =================
const HS_MAC = "b1";
const hoSo = (() => { try { return localStorage.getItem("ho-so") || HS_MAC; } catch { return HS_MAC; } })();
const khoaHs = k => k + (hoSo === HS_MAC ? "" : "@" + hoSo);
const lay = (k, mac) => { try { const v = JSON.parse(localStorage.getItem(khoaHs(k))); return v ?? mac; } catch { return mac; } };
const luu = (k, v) => { try { localStorage.setItem(khoaHs(k), JSON.stringify(v)); } catch {} };
const tuoiApp = (() => { try { return localStorage.getItem(khoaHs("tuoi")) || "5"; } catch { return "5"; } })();
const S = Object.assign({ nv: null, cap: tuoiApp === "10" ? "10" : "5", tu: [], sao: 0, xong: {}, dang: null, vt: null, daChao: false }, lay("tt", {}));
const luuS = () => luu("tt", S);
const cap10 = () => S.cap === "10";

const ngayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const soNgay = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return Math.floor(d.getTime() / 864e5); };
function ghiNk(loai, n) { const o = lay("nhat-ky", {}), r = o[ngayStr()] || (o[ngayStr()] = { gi: 0, d: 0, s: 0, n: 0 }); r[loai] = (r[loai] || 0) + (n || 1); luu("nhat-ky", o); }
const KHOANG = [0, 1, 2, 4, 8], daGhiTu = new Set();
function ghiTu(id, dung) {
  if (!id || !TU[id] || daGhiTu.has(id)) return; daGhiTu.add(id);
  const s = lay("tu-nho", {}), t = s[id] || { h: 0, s: 0 };
  if (dung) { t.h = Math.min(4, (t.h || 0) + 1); t.d = soNgay() + KHOANG[t.h]; } else { t.h = 1; t.s = (t.s || 0) + 1; t.d = soNgay() + 1; }
  s[id] = t; luu("tu-nho", s);
}
function ghiSaoApp(id, n) { const s = lay("sao", {}); s[id] = Math.max(s[id] || 0, n); luu("sao", s); }

// ================= Từ =================
const TU = {}; (window.TU_VUNG || []).forEach(c => c.tu.forEach(t => { TU[t.id] = t; }));
const tuCua = id => TU[id] ? TU[id] : (L.tuMoi[id] ? Object.assign({ id, moi: true }, L.tuMoi[id]) : null);
const tenBe = () => (S.nv && S.nv.ten) || "";
function dong(k) {
  const o = L.loi[k] || { ai: "be", en: k };
  return { ai: o.ai, en: ((cap10() && o.en10) || o.en).replace("{ten}", tenBe()), vi: (o.vi || "").replace("{ten}", tenBe()) };
}

// ================= Âm thanh =================
const am = new Audio(); am.preload = "auto";
const IM = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
let moKhoa = false, ac = null, chamCuoi = Date.now();
document.addEventListener("pointerdown", () => {
  chamCuoi = Date.now();
  if (moKhoa) return; moKhoa = true;
  if (!am.getAttribute("src")) { am.src = IM; am.play().catch(() => {}); }
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {}
}, { passive: true, capture: true });
let ketThucTruoc = null, batDau = 0, uocTinh = 1, dangDoc = false;
function dungAm() { am.pause(); am.onended = am.onerror = null; try { speechSynthesis.cancel(); } catch {} const f = ketThucTruoc; ketThucTruoc = null; f && f(); }
function noiMay(ai, text, fin) {
  if (!window.speechSynthesis) return void setTimeout(fin, 900);
  const u = new SpeechSynthesisUtterance(text); u.lang = ai === "kiki" ? "vi-VN" : "en-US"; u.rate = .92; u.pitch = ai === "kiki" ? 1.4 : 1;
  u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
}
function phatFile(src, ai, text) {
  dungAm(); dangDoc = true;
  return new Promise(res => {
    let xong = false; const fin = () => { if (xong) return; xong = true; dangDoc = false; clearTimeout(t); if (ketThucTruoc === fin) ketThucTruoc = null; res(); };
    ketThucTruoc = fin;
    const t = setTimeout(fin, 3000 + (text || "").length * 110);
    batDau = performance.now(); uocTinh = Math.max(800, (text || "").split(/\s+/).length * (ai === "kiki" ? 330 : 400));
    const may = () => { if (!xong) noiMay(ai, text, fin); };
    if (!src) return may();
    am.onended = fin; am.onerror = may; am.src = src; am.play().catch(fin);
  });
}
const phatLoi = (ai, text) => phatFile(AM[ai + "|" + text] ? "thi-tran/am-thanh/" + AM[ai + "|" + text] : "", ai, text);
function phatTu(id) {
  const t = tuCua(id); if (!t) return Promise.resolve();
  return t.moi ? phatLoi("tu", t.en) : phatFile("am-thanh/" + id + ".mp3", "be", t.en);
}
function tienDo() { if (am.src && !am.paused && isFinite(am.duration) && am.duration > 0) return am.currentTime / am.duration; return Math.min(1, (performance.now() - batDau) / uocTinh); }
function nhac(not, kieu, to, cach, dai) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    let t = ac.currentTime + .02;
    not.forEach(f => { const o = ac.createOscillator(), g = ac.createGain(); o.type = kieu; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(to, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dai);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dai + .05); t += cach; });
  } catch {}
}
const tiengDung = () => nhac([523, 659, 784, 1047], "triangle", .07, .08, .28);
const tiengSai = () => nhac([392, 294], "square", .03, .2, .24);
const tiengVui = () => nhac([300, 500, 350, 600], "sine", .08, .07, .15);
const tiengSao = () => nhac([784, 988, 1175, 1568, 1976], "triangle", .06, .1, .35);
const tiengBop = () => nhac([620, 940], "sine", .06, .05, .12);
const tiengCoi = () => nhac([392, 392], "square", .035, .2, .16);
const tiengMoi = () => nhac([880, 1320], "triangle", .06, .07, .2);
const tiengChim = () => nhac([2400, 2900, 2600], "sine", .015, .06, .07);

// ================= Hình =================
const HINH = {};
function taiHinh(id) {
  return new Promise(res => {
    if (HINH[id]) return res(HINH[id]);
    const img = new Image();
    img.onload = () => {
      const o = { src: img.src, w: img.naturalWidth, h: img.naturalHeight };
      try {
        const mw = 40, mh = Math.max(4, Math.round(40 * o.h / o.w)), c = document.createElement("canvas");
        c.width = mw; c.height = mh; const g = c.getContext("2d"); g.drawImage(img, 0, 0, mw, mh);
        const d = g.getImageData(0, 0, mw, mh).data, m = new Uint8Array(mw * mh);
        for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 50 ? 1 : 0;
        o.mask = { w: mw, h: mh, m };
      } catch {}
      HINH[id] = o; res(o);
    };
    img.onerror = () => { HINH[id] = { src: "", w: 1, h: 1 }; res(HINH[id]); };
    img.src = "thi-tran/hinh/" + id + ".webp";
  });
}
const srcHinh = id => "thi-tran/hinh/" + id + ".webp";

// ================= Thế giới =================
const { W, H } = TT;
const VAT = [], NGUOI = {}, THU = [], BUOM = [], XE = [], TAO_DAT = [];
let BUS = null, KIKI = null;
const BE = { x: TT.batDau[0], y: TT.batDau[1], duong: [], toc: 280, view: "truoc", trai: false, e: null, xong: null, trenXe: false, dangDi: false };

function veNen() {
  const nen = $("#nen"); nen.style.width = W + "px"; nen.style.height = H + "px";
  $("#lop-bong").style.width = W + "px"; $("#lop-bong").style.height = H + "px";
  const r = (o, thuoc) => `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" ${thuoc}/>`;
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>
    <pattern id="p-gach" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#F1E4C9"/>
      <path d="M0 1H40M0 21H40M20 1V21M1 21V40" stroke="#DCC9A4" stroke-width="2.5" fill="none"/></pattern>
    <pattern id="p-qt" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="46" height="46" fill="#EADBC0"/>
      <rect x="3" y="3" width="40" height="40" rx="6" fill="#F4E8D2"/></pattern>
    <linearGradient id="g-duong" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9AA5B4"/><stop offset="1" stop-color="#8592A3"/></linearGradient>
    <linearGradient id="g-bien" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EDCF2"/><stop offset=".35" stop-color="#55B9E4"/><stop offset="1" stop-color="#2F8FCB"/></linearGradient>
    <radialGradient id="g-ao" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#9BE2F5"/><stop offset=".7" stop-color="#5BBDE6"/><stop offset="1" stop-color="#3C9CCF"/></radialGradient>
  </defs>`;
  TT.leDuong.forEach(o => { s += r(o, `fill="#E8DABD"`) + r({ x: o.x, y: o.y + o.h - 5, w: o.w, h: 5 }, `fill="#CDBB98"`); });
  TT.duong.forEach(o => { s += r(o, `fill="url(#g-duong)"`); });
  const d0 = TT.duong[0], d1 = TT.duong[1];
  s += r({ x: d0.x, y: d0.y, w: d0.w, h: 4 }, `fill="#6F7B8B"`) + r({ x: d0.x, y: d0.y + d0.h - 4, w: d0.w, h: 4 }, `fill="#6F7B8B"`);
  s += `<line x1="0" y1="${d0.y + d0.h / 2}" x2="${W}" y2="${d0.y + d0.h / 2}" stroke="#F7F2E4" stroke-width="7" stroke-dasharray="48 36" stroke-linecap="round"/>`;
  s += `<line x1="${d1.x + d1.w / 2}" y1="${d1.y + 30}" x2="${d1.x + d1.w / 2}" y2="${d1.y + d1.h}" stroke="#F7F2E4" stroke-width="7" stroke-dasharray="44 34" stroke-linecap="round"/>`;
  const vk = TT.vachKe; for (let y = d0.y + 8; y < d0.y + d0.h - 10; y += 24) s += `<rect x="${vk.x}" y="${y}" width="${vk.w}" height="13" rx="3" fill="#FBF8EF"/>`;
  TT.loiDi.forEach(o => { s += `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="16" fill="url(#p-gach)" stroke="#D5BF95" stroke-width="4"/>`; });
  const q = TT.quangTruong;
  s += `<circle cx="${q.x}" cy="${q.y}" r="${q.r + 10}" fill="#D5BF95"/><circle cx="${q.x}" cy="${q.y}" r="${q.r}" fill="url(#p-qt)"/>`;
  const a = TT.ao;
  s += `<ellipse cx="${a.x}" cy="${a.y + 6}" rx="${a.rx + 18}" ry="${a.ry + 14}" fill="#C9C2A8"/><ellipse cx="${a.x}" cy="${a.y}" rx="${a.rx + 8}" ry="${a.ry + 6}" fill="#E4DCC4"/>
    <ellipse cx="${a.x}" cy="${a.y}" rx="${a.rx}" ry="${a.ry}" fill="url(#g-ao)"/>
    <ellipse class="song-ao" cx="${a.x - 30}" cy="${a.y - 10}" rx="${a.rx * .55}" ry="${a.ry * .45}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="4" stroke-dasharray="40 30"/>
    <ellipse cx="${a.x + 90}" cy="${a.y + 30}" rx="22" ry="11" fill="#6DBE5A"/><ellipse cx="${a.x - 110}" cy="${a.y + 20}" rx="18" ry="9" fill="#78C863"/>
    <circle cx="${a.x + 96}" cy="${a.y + 26}" r="6" fill="#FF9EC4"/>`;
  const b = TT.bien; let cat = `M0 ${b.cat}`, nuoc = `M0 ${b.nuoc}`, bot = `M0 ${b.nuoc + 6}`;
  for (let x = 0; x <= W; x += 50) { cat += ` L${x} ${b.cat + Math.sin(x / 140) * 16}`; nuoc += ` L${x} ${b.nuoc + Math.sin(x / 110 + 1) * 10}`; bot += ` L${x} ${b.nuoc + 6 + Math.sin(x / 110 + 1) * 10}`; }
  s += `<path d="${cat} L${W} ${H} L0 ${H}Z" fill="#F4DFA8"/><path d="${cat} L${W} ${H} L0 ${H}Z" fill="none" stroke="#E7CB86" stroke-width="6"/>
    <path d="${nuoc} L${W} ${H} L0 ${H}Z" fill="url(#g-bien)"/>
    <path class="song" d="${bot}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="60 40" opacity=".85"/>
    <path class="song cham" d="${bot.replace(/ (\d+(\.\d+)?)$/, " $1")}" transform="translate(0 30)" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="30 70" opacity=".5"/>`;
  s += `</svg>`;
  nen.innerHTML = s;
  // bóng mây trôi
  for (let i = 0; i < 4; i++) {
    const m = document.createElement("div"); m.className = "may";
    m.style.cssText = `top:${200 + i * 430}px;width:${520 + i * 90}px;height:${260 + i * 40}px;animation-duration:${70 + i * 17}s;animation-delay:${-i * 23}s`;
    $("#lop-bong").appendChild(m);
  }
}

// ---- vật thể ----
function taoBong(e, rong) {
  const b = document.createElement("div"); b.className = "bong";
  b.style.width = rong + "px"; b.style.height = rong * .34 + "px"; $("#lop-bong").appendChild(b); e.bong = b;
}
function taoVat(o, loai) {
  const hi = HINH[o.h]; if (!hi) return null;
  const w = o.cao ? o.cao * hi.w / hi.h : o.w, ht = o.cao || o.w * hi.h / hi.w;
  const el = document.createElement("div"); el.className = "vt " + (loai || "");
  el.innerHTML = `<div class="lat"><img src="${hi.src}" alt="" draggable="false"></div>`;
  el.style.width = w + "px"; el.style.height = ht + "px";
  $("#lop-vat").appendChild(el);
  const e = Object.assign({}, o, { loai, w, ht, el, latEl: el.firstChild, img: el.querySelector("img"), z: 0 });
  VAT.push(e); datViTri(e); return e;
}
function datViTri(e) {
  e.el.style.transform = `translate3d(${(e.x - e.w / 2).toFixed(1)}px,${(e.y - e.ht - e.z).toFixed(1)}px,0)`;
  const z = Math.round(e.y + (e.zPlus || 0)); if (z !== e._z) { e.el.style.zIndex = z; e._z = z; }
  if (e.bong) { e.bong.style.left = e.x + "px"; e.bong.style.top = e.y + "px"; }
}
function doiHinh(e, id) {
  const hi = HINH[id]; if (!hi || e.h === id) return;
  e.h = id; e.img.src = hi.src; if (e.cao) { e.w = e.cao * hi.w / hi.h; e.el.style.width = e.w + "px"; }
}
function hieuUng(e, ten) { e.el.classList.remove(ten); void e.el.offsetWidth; e.el.classList.add(ten); clearTimeout(e["t" + ten]); e["t" + ten] = setTimeout(() => e.el.classList.remove(ten), 800); }
const tuCuaVat = e => e.tu || TT.tuHinh[e.h] || null;

// ---- lưới đi được ----
const O = 20, GC = Math.ceil(W / O), GR = Math.ceil(H / O), LUOI = new Uint8Array(GC * GR);
function chanVung(x0, y0, x1, y1) {
  for (let cy = Math.max(0, Math.floor(y0 / O)); cy <= Math.min(GR - 1, Math.floor((y1 - 1) / O)); cy++)
    for (let cx = Math.max(0, Math.floor(x0 / O)); cx <= Math.min(GC - 1, Math.floor((x1 - 1) / O)); cx++) LUOI[cy * GC + cx] = 1;
}
function dungLuoi() {
  chanVung(0, 0, W, TT.vungDi.tren); chanVung(0, 0, 30, H); chanVung(W - 30, 0, W, H); chanVung(0, TT.bien.nuoc - 12, W, H);
  const a = TT.ao;
  for (let cy = 0; cy < GR; cy++) for (let cx = 0; cx < GC; cx++) {
    const x = (cx + .5) * O, y = (cy + .5) * O;
    if (((x - a.x) / (a.rx + 14)) ** 2 + ((y - a.y) / (a.ry + 12)) ** 2 < 1) LUOI[cy * GC + cx] = 1;
  }
  VAT.forEach(e => {
    let c = e.chan;
    if (c === 0) return;
    if (!c) {
      if (e.loai.includes("nha")) c = [e.w * .9, e.ht * .3];
      else if (e.loai.includes("cay")) c = /cay-/.test(e.h) ? [e.w * .22, 22] : [e.w * .62, 20];
      else if (e.loai.includes("nguoi")) c = [34, 14];
      else return;
    }
    chanVung(e.x - c[0] / 2, e.y - c[1], e.x + c[0] / 2, e.y + 2);
  });
}
const diDuoc = (x, y) => { const cx = Math.floor(x / O), cy = Math.floor(y / O); return cx >= 0 && cy >= 0 && cx < GC && cy < GR && !LUOI[cy * GC + cx]; };
function oGan(i) {  // ô đi được gần nhất
  if (!LUOI[i]) return i;
  const seen = new Uint8Array(GC * GR), q = [i]; seen[i] = 1;
  for (let k = 0; k < q.length && k < 6000; k++) {
    const c = q[k], cx = c % GC, cy = (c / GC) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GC || ny >= GR) continue;
      const j = ny * GC + nx; if (seen[j]) continue; seen[j] = 1; if (!LUOI[j]) return j; q.push(j);
    }
  }
  return -1;
}
function aSao(s, g) {
  const N = GC * GR, gS = new Float32Array(N).fill(1e9), tu = new Int32Array(N).fill(-1), dong = new Uint8Array(N), hp = [];
  const len = (f, i) => { hp.push([f, i]); let k = hp.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (hp[p][0] <= hp[k][0]) break; [hp[p], hp[k]] = [hp[k], hp[p]]; k = p; } };
  const lay1 = () => { const top = hp[0], cuoi = hp.pop(); if (hp.length) { hp[0] = cuoi; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k;
    if (l < hp.length && hp[l][0] < hp[m][0]) m = l; if (r < hp.length && hp[r][0] < hp[m][0]) m = r; if (m === k) break; [hp[m], hp[k]] = [hp[k], hp[m]]; k = m; } } return top; };
  const gx = g % GC, gy = (g / GC) | 0;
  const hf = i => { const dx = Math.abs(i % GC - gx), dy = Math.abs(((i / GC) | 0) - gy); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); };
  gS[s] = 0; len(hf(s), s);
  while (hp.length) {
    const [, i] = lay1(); if (i === g) break; if (dong[i]) continue; dong[i] = 1;
    const cx = i % GC, cy = (i / GC) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= GC || ny >= GR) continue;
      const j = ny * GC + nx; if (LUOI[j] || dong[j]) continue;
      if (dx && dy && (LUOI[cy * GC + nx] || LUOI[ny * GC + cx])) continue;
      const ng = gS[i] + (dx && dy ? Math.SQRT2 : 1);
      if (ng < gS[j]) { gS[j] = ng; tu[j] = i; len(ng + hf(j), j); }
    }
  }
  if (s !== g && tu[g] < 0) return null;
  const ds = []; for (let i = g; i !== s && i !== -1; i = tu[i]) ds.push(i); return ds.reverse();
}
function thang(a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 8);
  for (let k = 1; k <= n; k++) { const t = k / n; if (!diDuoc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; }
  return true;
}
function timDuong(x0, y0, x1, y1) {
  let s = Math.floor(y0 / O) * GC + Math.floor(x0 / O), g = Math.floor(y1 / O) * GC + Math.floor(x1 / O);
  s = oGan(s); const gocG = g; g = oGan(g); if (s < 0 || g < 0) return null;
  const o = aSao(s, g); if (!o) return null;
  const pts = [[x0, y0], ...o.map(i => [(i % GC + .5) * O, (((i / GC) | 0) + .5) * O])];
  if (g === gocG && diDuoc(x1, y1)) pts[pts.length - 1] = [x1, y1];
  const ra = []; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !thang(pts[i], pts[j])) j--; ra.push(pts[j]); i = j; }
  return ra;
}

// ================= Camera =================
const CAM = { x: W / 2, y: H / 2, s: .5, sDich: .5, lx: 0, ly: 0, keo: false, tongQuan: false, dao: 0, gioi: false };
const sMac = () => kep(Math.min(innerHeight / 540, innerWidth / 720), .45, 1.2);
const sNho = () => Math.min(innerWidth / W, innerHeight / H);
function capNhatCam(dt) {
  const vw = innerWidth, vh = innerHeight;
  let tx, ty;
  if (CAM.tongQuan) { tx = W / 2; ty = H / 2; }
  else if (!CAM.gioi) { CAM.dao += dt * .05; tx = W / 2 + Math.cos(CAM.dao) * 600; ty = H / 2 + Math.sin(CAM.dao * 1.3) * 300; }
  else { const f = BE.trenXe ? BUS : BE; tx = f.x + CAM.lx; ty = f.y - 70 + CAM.ly; }
  const k = CAM.keo ? 1 : 1 - Math.exp(-dt * 4);
  CAM.s += (CAM.sDich - CAM.s) * (1 - Math.exp(-dt * 5));
  CAM.x += (tx - CAM.x) * k; CAM.y += (ty - CAM.y) * k;
  const hw = vw / 2 / CAM.s, hh = vh / 2 / CAM.s;
  CAM.x = hw * 2 >= W ? W / 2 : kep(CAM.x, hw, W - hw);
  CAM.y = hh * 2 >= H ? H / 2 : kep(CAM.y, hh, H - hh);
  $("#the-gioi").style.transform = `translate3d(${(vw / 2 - CAM.x * CAM.s).toFixed(1)}px,${(vh / 2 - CAM.y * CAM.s).toFixed(1)}px,0) scale(${CAM.s.toFixed(4)})`;
}
const raMan = (x, y) => [(x - CAM.x) * CAM.s + innerWidth / 2, (y - CAM.y) * CAM.s + innerHeight / 2];
const vaoTG = (sx, sy) => [(sx - innerWidth / 2) / CAM.s + CAM.x, (sy - innerHeight / 2) / CAM.s + CAM.y];

// ================= Bé, Kiki =================
function datHuong(dx, dy) {
  let v = BE.view, trai = BE.trai;
  if (Math.abs(dx) > Math.abs(dy) * .9) { v = "ngang"; trai = dx < 0; } else { v = dy < 0 ? "sau" : "truoc"; }
  if (v !== BE.view) { BE.view = v; doiHinh(BE.e, S.nv.gioi + "-" + v); }
  if (trai !== BE.trai) { BE.trai = trai; BE.e.latEl.classList.toggle("trai", trai && v === "ngang"); }
  if (v !== "ngang") BE.e.latEl.classList.remove("trai"); else BE.e.latEl.classList.toggle("trai", BE.trai);
}
function diToi(x, y, xong) {
  const p = timDuong(BE.x, BE.y, x, y);
  if (!p || !p.length) { BE.xong = null; xong && xong(); return false; }
  BE.duong = p; BE.xong = xong || null; return true;
}
const phim = {};
function capNhatBe(dt) {
  if (BE.trenXe) { BE.x = BUS.x; BE.y = BUS.y + 30; return; }
  let di = false;
  const kx = (phim.ArrowRight || phim.d ? 1 : 0) - (phim.ArrowLeft || phim.a ? 1 : 0), ky = (phim.ArrowDown || phim.s ? 1 : 0) - (phim.ArrowUp || phim.w ? 1 : 0);
  if ((kx || ky) && !khoaCham) {
    BE.duong = []; BE.xong = null;
    const l = Math.hypot(kx, ky), nx = BE.x + kx / l * BE.toc * dt, ny = BE.y + ky / l * BE.toc * dt;
    if (diDuoc(nx, ny)) { BE.x = nx; BE.y = ny; } else if (diDuoc(nx, BE.y)) BE.x = nx; else if (diDuoc(BE.x, ny)) BE.y = ny;
    datHuong(kx, ky); di = true;
  } else if (BE.duong.length) {
    let buoc = BE.toc * dt;
    while (buoc > 0 && BE.duong.length) {
      const [tx, ty] = BE.duong[0], dx = tx - BE.x, dy = ty - BE.y, d = Math.hypot(dx, dy);
      if (d <= buoc) { BE.x = tx; BE.y = ty; BE.duong.shift(); buoc -= d; }
      else { BE.x += dx / d * buoc; BE.y += dy / d * buoc; datHuong(dx, dy); buoc = 0; }
    }
    di = true;
    if (!BE.duong.length) { const f = BE.xong; BE.xong = null; f && f(); }
  }
  if (di !== BE.dangDi) { BE.dangDi = di; BE.e.el.classList.toggle("di", di); if (!di && BE.view === "sau") { /* đứng lại quay mặt ra */ } }
  if (di) { CAM.lx *= Math.exp(-dt * 2.5); CAM.ly *= Math.exp(-dt * 2.5); }
  BE.e.x = BE.x; BE.e.y = BE.y; datViTri(BE.e);
}
let kikiT = 0;
function capNhatKiki(dt) {
  kikiT += dt;
  const f = BE.trenXe ? BUS : BE, huong = BE.trai ? 1 : -1;
  const tx = f.x + huong * 44, ty = f.y - 10;
  const k = 1 - Math.exp(-dt * 3);
  const dx = tx - KIKI.x;
  KIKI.x += dx * k; KIKI.y += (ty - KIKI.y) * k; KIKI.z = 104 + Math.sin(kikiT * 2.2) * 6;
  if (Math.abs(dx) > 4) KIKI.latEl.classList.toggle("trai", dx < 0);
  datViTri(KIKI);
}

// ================= Người, con vật, xe =================
function capNhatThu(dt, t) {
  THU.forEach(a => {
    if (a.boi) {
      a.goc += dt * a.tocGoc; const o = TT.ao;
      a.x = o.x + Math.cos(a.goc) * o.rx * a.bk; a.y = o.y + Math.sin(a.goc) * o.ry * a.bk + 10;
      a.latEl.classList.toggle("trai", Math.sin(a.goc) > 0); datViTri(a); return;
    }
    if (!a.di) return;
    a.cho -= dt;
    if (a.cho <= 0 && !a.dich) { const v = a.di; a.dich = [ngauNhien(v[0], v[2]), ngauNhien(v[1], v[3])]; }
    if (a.dich) {
      const dx = a.dich[0] - a.x, dy = a.dich[1] - a.y, d = Math.hypot(dx, dy), b = a.toc * dt;
      if (d < b) { a.dich = null; a.cho = ngauNhien(1.5, 5); a.el.classList.remove("di"); }
      else {
        const nx = a.x + dx / d * b, ny = a.y + dy / d * b;
        if (diDuoc(nx, ny)) { a.x = nx; a.y = ny; } else { a.dich = null; a.cho = 1; }
        a.latEl.classList.toggle("trai", dx < 0);
        if (a.nhay) { if (!a.el.classList.contains("nhay")) hieuUng(a, "nhay"); } else a.el.classList.add("di");
      }
      datViTri(a);
    }
  });
  BUOM.forEach(b => {
    if (b.an) return;
    b.x = b.goc[0] + Math.sin(t * .7 + b.ph) * 70 + Math.sin(t * 1.9 + b.ph) * 18;
    b.y = b.goc[1] + Math.cos(t * .9 + b.ph) * 34;
    b.z = 46 + Math.sin(t * 2.3 + b.ph) * 14;
    datViTri(b);
  });
  // chim bay ngang trời thỉnh thoảng
  if (Math.random() < dt / 9 && CHIM.length < 2) taoChim();
  for (let i = CHIM.length - 1; i >= 0; i--) {
    const c = CHIM[i]; c.x += c.v * dt; c.z = c.z0 + Math.sin(t * 3 + c.ph) * 10; datViTri(c);
    if (c.x > W + 80) { c.el.remove(); c.bong && c.bong.remove(); VAT.splice(VAT.indexOf(c), 1); CHIM.splice(i, 1); }
  }
}
const CHIM = [];
function taoChim() {
  const c = taoVat({ h: "chim-se", x: -60, y: ngauNhien(420, 1700), w: 34, tu: "bird" }, "thu bay");
  c.v = ngauNhien(160, 230); c.z0 = ngauNhien(220, 320); c.ph = Math.random() * 6; c.zPlus = 3000; CHIM.push(c);
  if (Math.hypot(c.y - BE.y, 0) < 500) tiengChim();
}
let lanCoi = 0;
function capNhatXe(dt) {
  const dsLan = { bac: [], nam: [] };
  XE.forEach(x => dsLan[x.lan].push(x)); dsLan.bac.push(BUS);
  const beTrenDuong = !BE.trenXe && BE.y > TT.duong[0].y - 6 && BE.y < TT.duong[0].y + TT.duong[0].h + 30;
  [...XE, BUS].forEach(x => {
    let dich = x.toc;
    // bé đứng trước mũi xe → phanh
    const truoc = (BE.x - x.x) * x.huong;
    if (beTrenDuong && Math.abs(BE.y - x.y) < 62 && truoc > -20 && truoc < x.w / 2 + 170) {
      dich = 0;
      if (x.v < 30 && !x.daCoi) { x.daCoi = true; tiengBop(); hieuUng(x, "nhun"); bongChu(x, "Beep beep!", -x.ht - 10); }
    } else x.daCoi = false;
    // xe phía trước
    dsLan[x.lan].forEach(k => {
      if (k === x) return; const kc = (k.x - x.x) * x.huong;
      if (kc > 0 && kc < (k.w + x.w) / 2 + 50) dich = Math.min(dich, k.v * .8);
    });
    if (x === BUS) dich = capNhatBus(dt, dich);
    x.v += (dich - x.v) * Math.min(1, dt * (dich < x.v ? 5 : 1.6));
    x.x += x.huong * x.v * dt;
    if (x.huong > 0 && x.x > W + 260) x.x = -260;
    if (x.huong < 0 && x.x < -260) { x.x = W + 260; if (x === BUS) BUS.daDo = null; }
    x.el.classList.toggle("xe-chay", x.v > 20);
    datViTri(x);
  });
  // cảnh sát nhắc khi bé xuống lòng đường ngoài vạch kẻ
  const vk = TT.vachKe;
  if (beTrenDuong && (BE.x < vk.x - 10 || BE.x > vk.x + vk.w + 10) && Date.now() - lanCoi > 16000 && !khoaCham) {
    lanCoi = Date.now(); tiengCoi(); const cs = NGUOI["canh-sat"]; noiNhanh(cs, "cs-duong");
  }
}
function capNhatBus(dt, dich) {
  if (BUS.dung > 0) {
    BUS.dung -= dt;
    const tram = BUS.daDo, gan = !BE.trenXe && !BUS.vuaXuong && Math.abs(BE.x - tram.x) < 220 && BE.y < 1010 && BE.y > 700;
    nutViec(gan && !khoaCham ? { chu: "🚌 Lên xe buýt", lam: lenXe } : null, "bus");
    if (gan && !BUS.daNhac) { BUS.daNhac = true; kikiNoi("kiki-xe-buyt"); }
    if (BUS.dung <= 0) { nutViec(null, "bus"); BUS.vuaXuong = false; }
    return 0;
  }
  const tram = TT.xeBuyt.tram.find(t => t !== BUS.daDo && Math.abs(BUS.x - t.x) < 140 && (BUS.x - t.x) * BUS.huong < 0);
  if (tram) {
    const con = Math.abs(BUS.x - tram.x);
    dich = Math.min(dich, Math.max(30, con * 1.6));
    if (con < 5) {
      BUS.x = tram.x; BUS.daDo = tram; BUS.dung = BE.trenXe ? 2.2 : 7; BUS.daNhac = false; BUS.v = 0;
      if (BE.trenXe) setTimeout(() => xuongXe(tram), 900);
    }
  }
  return dich;
}
function lenXe() {
  if (BE.trenXe) return;
  nutViec(null, "bus"); BE.trenXe = true; BE.duong = []; BE.e.el.classList.add("an"); BE.e.bong.style.opacity = 0;
  CAM.lx = CAM.ly = 0; BUS.dung = Math.min(BUS.dung, 1.6);
  noiCau(BE.e, dong("be-bus"));
}
function xuongXe(tram) {
  if (!BE.trenXe) return;
  BE.trenXe = false; BUS.vuaXuong = true; BE.x = tram.x + 205; BE.y = TT.duong[0].y - 14; BE.e.x = BE.x; BE.e.y = BE.y;
  BE.e.el.classList.remove("an"); BE.e.bong.style.opacity = 1; datViTri(BE.e); hieuUng(BE.e, "nhay");
  setTimeout(() => noiCau(BE.e, dong("be-bye-bus")), 300);
}

// ================= Lớp trên: bong bóng, dấu, mũi tên =================
const NOI = new Set();   // phần tử bám theo vật: {el, e, dy}
function bamTheo(el, e, dy, tuDo) { const o = { el, e, dy, tuDo }; NOI.add(o); $("#lop-tren").appendChild(el); datNoi(o); return o; }
function boBam(o) { if (!o) return; NOI.delete(o); o.el.remove(); }
function datNoi(o) {
  const e = o.e, [sx, sy] = raMan(e.x, e.y - e.z + (o.dy != null ? o.dy : -e.ht - 8));
  if (o.tuDo) {  // dấu trên đầu: ra ngoài màn thì ẩn, không ép vào mép
    const ngoai = sx < 0 || sx > innerWidth || sy < 40 || sy > innerHeight;
    o.el.style.visibility = ngoai ? "hidden" : ""; o.el.style.left = sx + "px"; o.el.style.top = sy + "px"; return;
  }
  const r = o.el.offsetWidth / 2 + 8;
  o.el.style.left = kep(sx, r, innerWidth - r) + "px"; o.el.style.top = Math.max(o.el.offsetHeight + 70, sy) + "px";
}
function bongChu(e, chu, dy) {
  const el = document.createElement("div"); el.className = "tu-noi"; el.innerHTML = `<b>${esc(chu)}</b>`;
  const o = bamTheo(el, e, dy); setTimeout(() => boBam(o), 2300);
}
let loiCuaKiki = null;
function taoBongLoi(e, o, kieu) {
  const el = document.createElement("div"); el.className = "loi " + (kieu || "");
  const ten = kieu === "kiki-loi" ? "Kiki" : (e.ten || (e === BE.e ? tenBe() : ""));
  const tu = o.en.split(/\s+/);
  el.innerHTML = (ten ? `<div class="ai">${esc(ten)}</div>` : "") +
    `<div class="en">${kieu === "kiki-loi" ? esc(o.en) : tu.map(w => `<span>${esc(w)}</span>`).join(" ")}</div>` +
    (o.vi && !cap10() && kieu !== "kiki-loi" ? `<div class="vi">${esc(o.vi)}</div>` : "");
  return bamTheo(el, e, e === KIKI ? -e.ht - 6 : null);
}
// Người nói 1 câu: bong bóng + giọng + chữ sáng dần. Xong khi đọc hết.
async function noiCau(e, o, kieu) {
  const b = taoBongLoi(e, o, kieu || (e === BE.e ? "be-loi" : ""));
  if (e.el) hieuUng(e, "nhun");
  const spans = b.el.querySelectorAll(".en span");
  const iv = setInterval(() => { const n = Math.ceil(tienDo() * spans.length); spans.forEach((s, i) => s.classList.toggle("sang", i < n)); }, 60);
  await phatLoi(e === BE.e ? "be" : o.ai, o.en);
  clearInterval(iv); spans.forEach(s => s.classList.add("sang"));
  await ngu(450); boBam(b);
}
async function kikiNoi(k) {
  const o = dong(k);
  if (loiCuaKiki) boBam(loiCuaKiki);
  const b = taoBongLoi(KIKI, { en: o.en }, "kiki-loi"); loiCuaKiki = b; hieuUng(KIKI, "nhun");
  await phatLoi("kiki", o.en);
  await ngu(900); if (loiCuaKiki === b) { boBam(b); loiCuaKiki = null; }
}
const daNoiNhanh = new Map();
function noiNhanh(e, k) {   // câu chào ngắn khi đi ngang (không khoá màn)
  if (!e || khoaCham) return;
  const o = dong(k); daNoiNhanh.set(e.id, Date.now()); noiCau(e, o);
}
// dấu ! trên đầu người có việc nhờ, 💬 trên đầu người cần gặp
const DAU = {};
function capNhatDau() {
  const dang = S.dang && TT.nhiemVu[S.dang.id], b = dang && dang.buoc[S.dang.buoc];
  TT.nguoi.forEach(n => {
    let loai = null;
    if (b && b.ai === n.id) loai = "noi";
    else if (!S.dang && Object.entries(TT.nhiemVu).some(([id, q]) => q.giao === n.id && !S.xong[id])) loai = "can";
    const cu = DAU[n.id];
    if (cu && cu.loai !== loai) { boBam(cu.o); delete DAU[n.id]; }
    if (loai && !DAU[n.id]) {
      const el = document.createElement("div"); el.className = "dau " + loai; el.textContent = loai === "noi" ? "💬" : "!";
      DAU[n.id] = { loai, o: bamTheo(el, NGUOI[n.id], -NGUOI[n.id].ht - 4, true) };
    }
  });
}
function capNhatMuiTen() {
  const mt = $("#mui-ten"), d = dichNhiemVu();
  if (!d || !CAM.gioi || CAM.tongQuan) { mt.hidden = true; return; }
  const [sx, sy] = raMan(d.x, d.y - (d.ht || 0) / 2), m = 46;
  if (sx > m && sx < innerWidth - m && sy > m + 50 && sy < innerHeight - m) { mt.hidden = true; return; }
  const cx = innerWidth / 2, cy = innerHeight / 2, gc = Math.atan2(sy - cy, sx - cx);
  const rx = innerWidth / 2 - m, ry = innerHeight / 2 - m - 20, t = Math.min(rx / Math.abs(Math.cos(gc) || 1e-6), ry / Math.abs(Math.sin(gc) || 1e-6));
  mt.hidden = false; mt.style.left = cx + Math.cos(gc) * t + "px"; mt.style.top = cy + 10 + Math.sin(gc) * t + "px";
  mt.querySelector(".nhon").style.transform = `rotate(${gc}rad)`;
  mt.querySelector(".vong").style.backgroundImage = `url(${srcHinh(d.h)})`;
}
function dichNhiemVu() {
  if (!S.dang) return null;
  const q = TT.nhiemVu[S.dang.id], b = q.buoc[S.dang.buoc]; if (!b) return null;
  if (b.ai) return NGUOI[b.ai];
  if (b.tim === "buom") { let gan = null, dmin = 1e9; BUOM.forEach(x => { if (x.an) return; const d = Math.hypot(x.x - BE.x, x.y - BE.y); if (d < dmin) { dmin = d; gan = x; } }); return gan; }
  if (b.tim === "tao") return TAO_DAT[0] || CAY_TAO;
  return null;
}

// ================= Chạm =================
let khoaCham = false;
function vatTai(wx, wy) {
  const ds = VAT.filter(e => e.chamDuoc !== false && !e.el.classList.contains("an") && e !== KIKI).sort((a, b) => (b.y + (b.zPlus || 0)) - (a.y + (a.zPlus || 0)));
  ds.push(KIKI);   // Kiki xét sau cùng để không che người
  for (const e of ds) {
    const x0 = e.x - e.w / 2, y0 = e.y - e.ht - e.z;
    if (e.w < 70) { if (Math.hypot(wx - e.x, wy - (y0 + e.ht / 2)) < 46) return e; continue; }
    if (wx < x0 || wx > x0 + e.w || wy < y0 || wy > y0 + e.ht) continue;
    const hi = HINH[e.h], mk = hi && hi.mask; if (!mk) return e;
    let u = (wx - x0) / e.w; if (e.latEl.classList.contains("trai")) u = 1 - u;
    const v = (wy - y0) / e.ht, mx = Math.min(mk.w - 1, Math.floor(u * mk.w)), my = Math.min(mk.h - 1, Math.floor(v * mk.h));
    if (mk.m[my * mk.w + mx]) return e;
  }
  return null;
}
function cham(sx, sy) {
  if (khoaCham || !CAM.gioi) return;
  const [wx, wy] = vaoTG(sx, sy);
  if (CAM.tongQuan) { thoatTongQuan(); }
  const e = vatTai(wx, wy);
  if (e) return chamVat(e);
  if (BE.trenXe) return;
  vongCham(wx, wy); diToi(wx, wy);
}
function vongCham(x, y) {
  const v = document.createElement("div"); v.className = "cham-dat"; v.style.left = x + "px"; v.style.top = y + "px"; v.style.zIndex = 1;
  $("#lop-bong").appendChild(v); setTimeout(() => v.remove(), 600);
}
function laRoi(e) {
  for (let i = 0; i < 6; i++) {
    const l = document.createElement("div"); l.className = "la-roi";
    l.style.left = e.x + ngauNhien(-e.w * .35, e.w * .35) + "px"; l.style.top = e.y - e.ht * ngauNhien(.45, .85) + "px";
    l.style.setProperty("--dx", ngauNhien(-60, 60) + "px"); l.style.zIndex = Math.round(e.y) + 1; l.style.animationDelay = i * .06 + "s";
    if (/hoa/.test(e.h)) l.style.background = "#FF9EC4";
    $("#lop-vat").appendChild(l); setTimeout(() => l.remove(), 1700);
  }
}
async function chamVat(e) {
  tiengMoi();
  if (e === BE.e) { hieuUng(e, "nhay"); return noiCau(BE.e, { en: "Hello! I'm " + tenBe() + "!", vi: "" }); }
  if (e === KIKI) { hieuUng(e, "nhay"); return kikiNoi(S.dang ? "kiki-nv" : "kiki-chao"); }
  if (e.loai.includes("nguoi")) return gapNguoi(e);
  const b = buocDang();
  if (e.loai.includes("buom") && b && b.tim === "buom") return nhatMon(e, "buom");
  if (e.loai.includes("tao-dat")) { if (b && b.tim === "tao") return nhatMon(e, "tao"); }
  if (e === CAY_TAO && b && b.tim === "tao") { hieuUng(e, "lac"); laRoi(e); return rungTao(); }
  if (e === BUS && BUS.dung > 0 && Math.abs(BE.x - BUS.daDo.x) < 170) return lenXe();
  // phản ứng chung
  if (e.loai.includes("cay")) { hieuUng(e, "lac"); laRoi(e); }
  else if (e.loai.includes("thu") || e.loai.includes("buom")) hieuUng(e, "nhay");
  else { hieuUng(e, "nhun"); if (e.loai.includes("xe")) tiengBop(); }
  hienTu(e);
}
function hienTu(e) {
  const id = tuCuaVat(e), t = id && tuCua(id); if (!t) return;
  const moi = !S.tu.includes(id);
  const el = document.createElement("div"); el.className = "tu-noi";
  const phu = cap10() ? (t.vd ? esc(t.vd) : esc(t.vi || "")) : esc(t.vi || "");
  el.innerHTML = `<b>${esc(t.en)}</b>${phu ? `<small>${phu}</small>` : ""}${moi ? `<span class="moi">MỚI +1</span>` : ""}`;
  const o = bamTheo(el, e, -e.ht - e.z - 6); setTimeout(() => boBam(o), 2400);
  phatTu(id);
  if (moi) {
    S.tu.push(id); luuS(); ghiTu(id, true); ghiNk("d");
    setTimeout(() => { bayVe(e.h, e, $("#nut-so-tu")); demTu(); }, 700);
  }
}
function bayVe(hinh, tuVat, dich, xong) {
  const [sx, sy] = tuVat.x != null ? raMan(tuVat.x, tuVat.y - tuVat.ht / 2) : [tuVat.left, tuVat.top];
  const b = document.createElement("div"); b.className = "bay-ve"; b.innerHTML = `<img src="${srcHinh(hinh)}" alt="">`;
  b.style.left = sx - 23 + "px"; b.style.top = sy - 23 + "px"; document.body.appendChild(b);
  const r = dich.getBoundingClientRect ? dich.getBoundingClientRect() : null;
  const [dx, dy] = r ? [r.left + r.width / 2, r.top + r.height / 2] : raMan(dich.x, dich.y - dich.ht / 2);
  requestAnimationFrame(() => requestAnimationFrame(() => { b.style.left = dx - 23 + "px"; b.style.top = dy - 23 + "px"; b.style.transform = "scale(.6)"; }));
  setTimeout(() => { b.remove(); if (dich.classList) hieuUng({ el: dich }, "nay"); xong && xong(); }, 850);
}

// ================= Nhiệm vụ =================
const buocDang = () => S.dang ? TT.nhiemVu[S.dang.id].buoc[S.dang.buoc] : null;
let phien = 0;
class Dung extends Error {}
async function gapNguoi(n) {
  if (khoaCham) return;
  const d = Math.hypot(n.x - BE.x, n.y - BE.y);
  if (d > 110) {
    const ben = BE.x < n.x ? -1 : 1;
    let tx = n.x + ben * 62, ty = n.y + 16;
    if (!diDuoc(tx, ty)) { tx = n.x - ben * 62; }
    hieuUng(n, "nhun");
    return diToi(tx, ty, () => noiChuyen(n));
  }
  noiChuyen(n);
}
async function noiChuyen(n) {
  if (khoaCham) return;
  const p = ++phien; khoaCham = true; BE.duong = []; daNoiNhanh.set(n.id, Date.now());
  datHuong(n.x - BE.x, 0); doiHinh(BE.e, S.nv.gioi + (Math.abs(n.x - BE.x) > 30 ? "-ngang" : "-truoc"));
  try {
    const q = S.dang && TT.nhiemVu[S.dang.id], b = buocDang();
    if (b && b.ai === n.id) {
      await chayKb(b.kb, n, p);
      if (S.dang && !S.xong[S.dang.id]) { S.dang.buoc++; S.dang.dem = 0; luuS(); }
    } else if (q && q.cho && q.cho[n.id]) {
      await noiCau(n, dong(q.cho[n.id]));
      const goiY = { "banh-mi": "kiki-banh", buom: "kiki-buom", tao: "kiki-tao" }[S.dang.id]; if (goiY) await kikiNoi(goiY);
    } else {
      const moi = !S.dang && Object.entries(TT.nhiemVu).find(([id, x]) => x.giao === n.id && !S.xong[id]);
      if (moi) {
        S.dang = { id: moi[0], buoc: 0, dem: 0 }; luuS(); capNhatViec(true);
        await chayKb(moi[1].buoc[0].kb, n, p);
        if (S.dang) { S.dang.buoc = 1; S.dang.dem = 0; luuS(); }
      } else {
        const coViec = Object.entries(TT.nhiemVu).some(([id, x]) => x.giao === n.id && !S.xong[id]);
        await noiCau(n, dong((S.xong && Object.entries(TT.nhiemVu).some(([id, x]) => x.giao === n.id && S.xong[id]) && TT.xongRoi[n.id]) || TT.chao[n.id]));
        if (coViec && S.dang) await kikiNoi("kiki-dang-ban");
        else await chonCau({ chon: [{ loi: "be-hello", dung: true }, { loi: "be-bye", dung: true }] }, n, p);
      }
    }
  } catch (err) { if (!(err instanceof Dung)) console.error(err); }
  finally { if (p === phien) { khoaCham = false; anLua(); capNhatViec(); } }
}
async function chayKb(kb, n, p) {
  for (const b of kb) {
    if (p !== phien) throw new Dung();
    if (b.noi) { const o = dong(b.noi); await noiCau(NGUOI[o.ai] || n, o); }
    else if (b.kiki) await kikiNoi(b.kiki);
    else if (b.chon) await chonCau(b, n, p);
    else if (b.nhan) { await new Promise(r => bayVe(b.nhan, n, BE.e, r)); S.cam = b.nhan; luuS(); capNhatViec(); tiengMoi(); veMonCam(); }
    else if (b.dua) { S.cam = null; veMonCam(); await new Promise(r => bayVe(b.dua, BE.e, n, r)); luuS(); tiengMoi(); hieuUng(n, "nhay"); }
    else if (b.thuong) await thuong(S.dang.id);
  }
}
// Bé chọn câu để nói. 5 tuổi: chạm 1 lần nghe, chạm lần 2 chọn. 10 tuổi: chạm là chọn.
async function chonCau(b, n, p) {
  let sai = 0;
  for (;;) {
    const kq = await hienLua(b.chon, p, sai >= 2);
    if (p !== phien) throw new Dung();
    await noiCau(BE.e, dong(kq.loi));
    if (kq.dung) { tiengDung(); ghiNk("d"); if (kq.tu) ghiTu(kq.tu, sai === 0); return kq; }
    sai++;
    if (kq.vui) { tiengVui(); await noiCau(n, dong(kq.vui)); }
    else { tiengSai(); ghiNk("s"); if (kq.tu) ghiTu(kq.tu, false); await noiCau(n, dong(kq.sai || "hmm")); }
    if (b.goi && (sai >= 1)) await kikiNoi(b.goi);
    else if (kq.vui === "hoa-potato") await kikiNoi("kiki-khoai");
  }
}
function hienLua(ds, p, goiY) {
  return new Promise(res => {
    const box = $("#lua"); box.innerHTML = ""; box.hidden = false;
    const mot = ds.length === 1;
    (mot ? ds : tron(ds)).forEach(o => {
      const d = dong(o.loi), bt = document.createElement("button");
      const hinh = o.hinh && !cap10();
      bt.className = "lc" + (hinh ? " hinh" : "") + (goiY && o.dung ? " goi-y" : "");
      bt.innerHTML = hinh ? `<img src="${srcHinh(o.hinh)}" alt=""><span>${esc(tuCua(o.tu) ? tuCua(o.tu).en : d.en)}</span>`
        : `${o.hinh ? `<img src="${srcHinh(o.hinh)}" alt="">` : ""}<span>${esc(d.en)}</span><span class="loa">🔊</span>`;
      bt.onclick = async ev => {
        ev.stopPropagation();
        if (p !== phien) return;
        if (!cap10() && !mot && !bt.classList.contains("chon-1")) {
          box.querySelectorAll(".lc").forEach(x => x.classList.remove("chon-1")); bt.classList.add("chon-1");
          if (o.tu && hinh) phatTu(o.tu); else phatLoi("be", d.en);
          return;
        }
        box.hidden = true; box.innerHTML = ""; res(o);
      };
      box.appendChild(bt);
    });
    if (!cap10() && !mot && !S.daHuongDanChon) { S.daHuongDanChon = true; luuS(); kikiNoi("kiki-chon"); }
  });
}
function anLua() { const box = $("#lua"); box.hidden = true; box.innerHTML = ""; }

// món bé đang cầm (bánh mì...) hiện trên đầu bé
let monCamO = null;
function veMonCam() {
  if (monCamO) { boBam(monCamO); monCamO = null; }
  if (!S.cam || !BE.e) return;
  const el = document.createElement("div"); el.className = "mon-cam"; el.innerHTML = `<img src="${srcHinh(S.cam)}" alt="">`;
  monCamO = bamTheo(el, BE.e, -BE.e.ht - 6, true);
}

// nhặt bướm / táo
function nhatMon(e, loai) {
  const b = buocDang(); if (!b || b.tim !== loai) return;
  S.dang.dem = (S.dang.dem || 0) + 1; luuS();
  const so = ["one", "two", "three", "four", "five"][S.dang.dem - 1];
  tiengMoi(); hieuUng(e, "nhay");
  bongChu(e, so ? so[0].toUpperCase() + so.slice(1) + "!" : "+1", -e.ht - e.z - 8);
  if (so) phatTu(so);
  setTimeout(() => {
    if (loai === "buom") { e.an = true; e.el.classList.add("an"); e.bong && (e.bong.style.opacity = 0); setTimeout(() => { e.an = false; e.el.classList.remove("an"); e.bong && (e.bong.style.opacity = 1); }, 40000); }
    else { e.el.remove(); e.bong && e.bong.remove(); VAT.splice(VAT.indexOf(e), 1); TAO_DAT.splice(TAO_DAT.indexOf(e), 1); }
  }, 450);
  bayVe(loai === "buom" ? "buom" : "tao", e, $("#viec"));
  capNhatViec(true);
  if (S.dang.dem >= b.so) {
    S.dang.buoc++; S.dang.dem = 0; luuS();
    setTimeout(() => { capNhatViec(true); if (b.xong) kikiNoi(b.xong); tiengDung(); }, 900);
  }
}
let CAY_TAO = null;
function rungTao() {
  const b = buocDang(); if (!b) return;
  if (TAO_DAT.length + (S.dang.dem || 0) >= b.so) return;
  const t = taoVat({ h: "tao", x: CAY_TAO.x + ngauNhien(-70, 70), y: CAY_TAO.y + ngauNhien(14, 50), w: 34, tu: "apple" }, "vat tao-dat mon-roi");
  taoBong(t, 26); TAO_DAT.push(t); tiengVui();
}

// ================= Thưởng =================
async function thuong(qid) {
  const q = TT.nhiemVu[qid];
  S.xong[qid] = true; S.sao += 3; S.dang = null; S.cam = null; luuS(); ghiSaoApp("tt-" + qid, 3);
  capNhatViec(); capNhatHud(); tiengSao(); phao();
  const tu = new Set(); q.buoc.forEach(b => (b.kb || []).forEach(k => (k.chon || []).forEach(c => c.tu && tu.add(c.tu)))); if (q.mon) tu.add(q.mon);
  tu.forEach(id => { if (tuCua(id) && !S.tu.includes(id)) S.tu.push(id); }); luuS(); demTu();
  $("#thuong .noi-dung").innerHTML = `<h2>${q.icon} ${esc(q.ten)}</h2><div class="thuong-sao"><span>⭐</span><span>⭐</span><span>⭐</span></div>
    <div class="luoi-tu">${[...tu].map(id => { const t = tuCua(id); return t ? `<button class="o-tu" data-tu="${id}"><img src="${anhTu(id)}" alt=""><b>${esc(t.en)}</b><small>${esc(t.vi || "")}</small></button>` : ""; }).join("")}</div>`;
  $("#thuong").hidden = false;
  setTimeout(() => phatFile("am-thanh/_well-done.mp3", "be", "Well done!"), 500);
  await new Promise(r => { $("#thuong .nut-lon").onclick = () => { $("#thuong").hidden = true; r(); }; });
  kikiNoi("kiki-xong");
}
const ANH_TU = {};
const anhTu = id => ANH_TU[id] ? srcHinh(ANH_TU[id]) : (TU[id] ? "hinh/" + id + ".jpg" : "");
function phao() {
  const c = $("#phao"), g = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const mau = ["#FF8A3D", "#FFC531", "#2FB37A", "#4AA8FF", "#FF6FA8", "#9C6BFF"];
  const ht = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .45, vx: ngauNhien(-9, 9), vy: ngauNhien(-15, -4), r: ngauNhien(5, 10), m: mau[Math.floor(Math.random() * mau.length)], q: Math.random() * 6 }));
  let t0 = performance.now();
  (function ve(t) {
    const dt = Math.min(.05, (t - t0) / 1000); t0 = t; g.clearRect(0, 0, c.width, c.height); let con = 0;
    ht.forEach(h => { h.vy += 22 * dt; h.x += h.vx * dt * 60; h.y += h.vy * dt * 60; h.q += dt * 8; if (h.y < c.height + 20) con++;
      g.save(); g.translate(h.x, h.y); g.rotate(h.q); g.fillStyle = h.m; g.fillRect(-h.r / 2, -h.r / 4, h.r, h.r / 2); g.restore(); });
    if (con) requestAnimationFrame(ve); else g.clearRect(0, 0, c.width, c.height);
  })(t0);
}

// ================= HUD =================
function capNhatHud() {
  $("#hud-ten").textContent = tenBe(); $("#hud-sao").textContent = "⭐ " + S.sao;
  if (S.nv) $(".the-be .mat").style.backgroundImage = `url(${srcHinh(S.nv.gioi + "-truoc")})`;
  demTu();
}
const TU_THE_GIOI = [];
function demTu() { const n = S.tu.length; $("#nut-so-tu .so").textContent = n; }
function capNhatViec(nay) {
  const v = $("#viec"), b = buocDang();
  capNhatDau();
  if (!b) { v.hidden = true; return; }
  const q = TT.nhiemVu[S.dang.id];
  v.hidden = false;
  v.innerHTML = `<span class="ic">${q.icon}</span><span>${esc(b.viec)}</span>${b.tim ? `<span class="dem">${S.dang.dem || 0}/${b.so}</span>` : ""}`;
  if (nay) hieuUng({ el: v }, "moi");
}
let nutHienTai = null;
function nutViec(o, nguon) {
  const n = $("#nut-viec");
  if (!o) { if (nutHienTai === nguon) { n.hidden = true; nutHienTai = null; } return; }
  if (nutHienTai === nguon && !n.hidden) return;
  nutHienTai = nguon; n.textContent = o.chu; n.hidden = false; n.onclick = e => { e.stopPropagation(); o.lam(); };
}
function moSoTu() {
  const co = new Set(S.tu);
  $("#so-tu .noi-dung").innerHTML = `<h2>📒 Từ của ${esc(tenBe())} <small>(${S.tu.length}/${TU_THE_GIOI.length})</small></h2>
    ${S.tu.length ? "" : `<p class="trong">Chạm vào cây, xe, con vật, nhà... để nhặt từ mới nhé!</p>`}
    <div class="luoi-tu">${TU_THE_GIOI.map(id => { const t = tuCua(id); return `<button class="o-tu ${co.has(id) ? "" : "chua"}" data-tu="${co.has(id) ? id : ""}">
      <img src="${anhTu(id)}" alt=""><b>${co.has(id) ? esc(t.en) : "?"}</b><small>${co.has(id) ? esc(t.vi || "") : ""}</small></button>`; }).join("")}</div>`;
  $("#so-tu").hidden = false;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".o-tu[data-tu]"); if (!b || !b.dataset.tu) return;
  hieuUng({ el: b }, "nay"); phatTu(b.dataset.tu).then(() => { const t = TU[b.dataset.tu]; if (t && t.vd) phatFile("am-thanh/vd-" + b.dataset.tu + ".mp3", "be", t.vd); });
});

// ---- xem toàn cảnh ----
let nhanTQ = [];
function vaoTongQuan() {
  if (!CAM.gioi || khoaCham) return;
  CAM.tongQuan = true; CAM.sDich = sNho(); CAM.lx = CAM.ly = 0;
  TT.nha.filter(n => n.ten).forEach(n => {
    const e = VAT.find(v => v.id === n.id); if (!e) return;
    const el = document.createElement("div"); el.className = "nhan-noi"; el.textContent = n.ten;
    el.onclick = ev => { ev.stopPropagation(); thoatTongQuan(); diToi(n.cua[0], n.cua[1] + 20); };
    nhanTQ.push(bamTheo(el, e, -e.ht * .55));
  });
}
function thoatTongQuan() { CAM.tongQuan = false; CAM.sDich = sMac(); nhanTQ.forEach(boBam); nhanTQ = []; }

// ================= Nhập (chạm, kéo, chụm, phím) =================
function ganNhap() {
  const k = $("#khung"), ptr = new Map(); let keo = null, chum = null;
  k.addEventListener("pointerdown", e => {
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { k.setPointerCapture(e.pointerId); } catch {}
    if (ptr.size === 1) keo = { x0: e.clientX, y0: e.clientY, t: performance.now(), lx: CAM.lx, ly: CAM.ly, xa: 0 };
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()]; chum = { d: Math.hypot(a.x - b.x, a.y - b.y), s: CAM.sDich }; keo = null; CAM.keo = false; }
  });
  k.addEventListener("pointermove", e => {
    if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (chum && ptr.size === 2) {
      const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      CAM.sDich = kep(chum.s * d / chum.d, sNho(), 1.5); CAM.s = CAM.sDich; return;
    }
    if (!keo || !CAM.gioi) return;
    const dx = e.clientX - keo.x0, dy = e.clientY - keo.y0; keo.xa = Math.max(keo.xa, Math.hypot(dx, dy));
    if (keo.xa > 14) {
      CAM.keo = true;
      CAM.lx = kep(keo.lx - dx / CAM.s, -W, W); CAM.ly = kep(keo.ly - dy / CAM.s, -H, H);
    }
  });
  const len = e => {
    if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId);
    if (keo && keo.xa <= 14 && performance.now() - keo.t < 700 && e.type === "pointerup") cham(e.clientX, e.clientY);
    if (CAM.keo) {  // giữ chỗ đã kéo tới, không để camera giật
      const f = BE.trenXe ? BUS : BE; CAM.lx = CAM.x - f.x; CAM.ly = CAM.y - (f.y - 70);
    }
    if (!ptr.size) { keo = null; chum = null; CAM.keo = false; }
  };
  k.addEventListener("pointerup", len); k.addEventListener("pointercancel", len);
  k.addEventListener("wheel", e => { e.preventDefault(); CAM.sDich = kep(CAM.sDich * Math.exp(-e.deltaY * .0015), sNho(), 1.5); }, { passive: false });
  addEventListener("keydown", e => { if (e.target.tagName === "INPUT") return; phim[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; if (e.key.startsWith("Arrow")) e.preventDefault(); });
  addEventListener("keyup", e => { phim[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
  addEventListener("blur", () => Object.keys(phim).forEach(x => phim[x] = false));
  addEventListener("resize", () => { if (CAM.tongQuan) CAM.sDich = sNho(); else if (CAM.gioi) CAM.sDich = sMac(); });
  $("#nut-so-tu").onclick = e => { e.stopPropagation(); moSoTu(); };
  $("#nut-tq").onclick = e => { e.stopPropagation(); CAM.tongQuan ? thoatTongQuan() : vaoTongQuan(); };
  document.querySelectorAll(".phu .dong").forEach(b => b.onclick = () => { b.closest(".phu").hidden = true; });
  ["#so-tu", "#thuong", "#man-dau"].forEach(s => $(s).addEventListener("pointerdown", e => e.stopPropagation()));
  ["#hud-trai", "#hud-phai", "#lua", "#nut-viec", "#viec"].forEach(s => $(s).addEventListener("pointerdown", e => e.stopPropagation()));
}

// ================= Vòng lặp =================
let tTruoc = performance.now(), tong = 0, luuLuc = 0;
function vong(t) {
  const dt = Math.min(.05, (t - tTruoc) / 1000); tTruoc = t; tong += dt;
  if (CAM.gioi) { capNhatBe(dt); capNhatKiki(dt); }
  capNhatThu(dt, tong); capNhatXe(dt);
  capNhatCam(dt);
  NOI.forEach(datNoi);
  if (CAM.gioi) {
    capNhatMuiTen();
    // chào khi đi ngang
    if (!khoaCham && !dangDoc && !BE.trenXe) TT.nguoi.forEach(n => {
      const e = NGUOI[n.id], d = Math.hypot(e.x - BE.x, e.y - BE.y), cu = daNoiNhanh.get(n.id) || 0;
      if (d < 170 && Date.now() - cu > 60000 && n.id !== "canh-sat") noiNhanh(e, TT.chao[n.id]);
    });
    luuLuc += dt; if (luuLuc > 5) { luuLuc = 0; S.vt = [Math.round(BE.x), Math.round(BE.y)]; luuS(); if (Date.now() - chamCuoi < 60000 && !document.hidden) ghiNk("gi", 5); }
  }
  requestAnimationFrame(vong);
}

// ================= Màn đầu =================
const MD = { gioi: "be-trai", ten: "" };
function veManDau() {
  const m = $("#man-dau .noi-dung");
  const coRoi = S.nv && S.nv.ten;
  if (coRoi && !MD.doi) {
    m.innerHTML = `<div class="tieu-de">Thị Trấn Hello</div><div class="phu-de">Đi dạo, gặp mọi người và nói tiếng Anh</div>
      <div class="chon-be"><button class="chon" disabled><img src="${srcHinh(S.nv.gioi + "-truoc")}" alt=""></button></div>
      <button class="nut-lon" id="vao">▶ Chơi tiếp, ${esc(S.nv.ten)}!</button>
      <p><button class="lc" id="doi-ban" style="margin:10px auto 0;font-size:16px;min-width:0">Đổi bạn khác</button></p>`;
    $("#vao").onclick = vaoGame; $("#doi-ban").onclick = () => { MD.doi = true; veManDau(); };
    return;
  }
  MD.gioi = (S.nv && S.nv.gioi) || MD.gioi; MD.ten = MD.ten || (S.nv && S.nv.ten) || "";
  m.innerHTML = `<div class="tieu-de">Thị Trấn Hello</div><div class="phu-de">Chọn bạn của em rồi vào thị trấn nhé!</div>
    <div class="chon-be">${["be-trai", "be-gai"].map(g => `<button data-gioi="${g}" class="${MD.gioi === g ? "chon" : ""}"><img src="${srcHinh(g + "-truoc")}" alt=""></button>`).join("")}</div>
    <div class="chon-ten">${L.ten.map(t => `<button data-ten="${t}" class="${MD.ten === t ? "chon" : ""}">${t}</button>`).join("")}
      <input id="ten-rieng" maxlength="12" placeholder="Tên khác..." value="${L.ten.includes(MD.ten) ? "" : esc(MD.ten)}"></div>
    <div class="chon-tuoi">Bé chơi: ${["5", "10"].map(c => `<button data-cap="${c}" class="${S.cap === c ? "chon" : ""}">${c === "5" ? "5 tuổi (nghe + hình)" : "10 tuổi (đọc câu)"}</button>`).join("")}</div>
    <button class="nut-lon" id="vao">▶ Vào thị trấn</button>`;
  m.querySelectorAll("[data-gioi]").forEach(b => b.onclick = () => { MD.gioi = b.dataset.gioi; phatTu(b.dataset.gioi === "be-trai" ? "boy" : "girl"); veManDau(); });
  m.querySelectorAll("[data-ten]").forEach(b => b.onclick = () => { MD.ten = b.dataset.ten; phatLoi("be", "My name is " + MD.ten + "."); veManDau(); });
  m.querySelectorAll("[data-cap]").forEach(b => b.onclick = () => { S.cap = b.dataset.cap; luuS(); veManDau(); });
  $("#ten-rieng").oninput = e => { MD.ten = e.target.value.trim(); m.querySelectorAll("[data-ten]").forEach(b => b.classList.remove("chon")); };
  $("#vao").onclick = () => {
    if (!MD.ten) { const i = $("#ten-rieng"); i.focus(); hieuUng({ el: i }, "nay"); i.placeholder = "Chọn tên nhé!"; return; }
    S.nv = { gioi: MD.gioi, ten: MD.ten.slice(0, 1).toUpperCase() + MD.ten.slice(1) }; luuS(); vaoGame();
  };
}
function vaoGame() {
  $("#man-dau").hidden = true; MD.doi = false;
  doiHinh(BE.e, S.nv.gioi + "-truoc"); BE.view = "truoc";
  if (S.vt && diDuoc(S.vt[0], S.vt[1])) { BE.x = S.vt[0]; BE.y = S.vt[1]; }
  BE.e.x = BE.x; BE.e.y = BE.y; BE.e.el.classList.remove("an"); BE.e.bong.style.opacity = 1; datViTri(BE.e);
  KIKI.x = BE.x - 60; KIKI.y = BE.y; KIKI.el.classList.remove("an"); KIKI.bong.style.opacity = 1;
  CAM.gioi = true; CAM.s = sNho(); CAM.sDich = sMac(); CAM.lx = CAM.ly = 0;
  $("#hud-trai").hidden = $("#hud-phai").hidden = false;
  capNhatHud(); capNhatViec(); veMonCam();
  setTimeout(() => { hieuUng(BE.e, "nhay"); if (!S.daChao) { S.daChao = true; luuS(); kikiNoi("kiki-chao").then(() => kikiNoi("kiki-nv")); } }, 1100);
}

// ================= Khởi động =================
async function khoiDong() {
  const ids = new Set(["co", "be-trai-truoc", "be-trai-ngang", "be-trai-sau", "be-gai-truoc", "be-gai-ngang", "be-gai-sau", "kiki", "buom", "tao", "banh-mi", "banh-kem", "chim-se", TT.xeBuyt.h]);
  [...TT.nha, ...TT.vat, ...TT.nguoi, ...TT.thu, ...TT.xe].forEach(o => ids.add(o.h));
  let xong = 0; const tong = ids.size, chu = $("#dang-tai b");
  await Promise.all([...ids].map(id => taiHinh(id).then(() => { xong++; chu.textContent = Math.round(xong / tong * 100) + "%"; })));
  veNen();
  TT.nha.forEach(o => { const e = taoVat(o, "nha"); taoBong(e, e.w * .96); });
  TT.vat.forEach((o, i) => {
    const cay = /^(cay|bui|khom)/.test(o.h);
    const e = taoVat(o, cay ? "cay" : "vat"); if (!e) return;
    if (cay) e.el.style.setProperty("--tre", (-i * .37) + "s");
    taoBong(e, cay ? e.w * .62 : e.w * .8);
    if (o.id === "cay-tao") CAY_TAO = e;
  });
  TT.nguoi.forEach(o => { const e = taoVat(o, "nguoi tho-dai"); taoBong(e, e.w * 1.1); NGUOI[o.id] = e; e.el.style.animationDelay = Math.random() * -2 + "s"; });
  TT.thu.forEach((o, i) => {
    const e = taoVat(o, "thu" + (o.boi ? " boi" : "")); taoBong(e, e.w * .9);
    e.toc = o.h === "cho" ? 90 : 45; e.cho = ngauNhien(0, 3); e.goc = i * 1.7; e.bk = [.45, .6, .3][i % 3]; e.tocGoc = .12 + i * .03;
    if (o.boi) { e.el.style.setProperty("--tre", -i * .7 + "s"); e.chamDuoc = true; }
    THU.push(e);
  });
  TT.buom.forEach((p, i) => { const e = taoVat({ h: "buom", x: p[0], y: p[1], w: 42, tu: "butterfly" }, "buom bay"); e.goc = p; e.ph = i * 1.9; e.zPlus = 2000; taoBong(e, 20); BUOM.push(e); });
  TT.xe.forEach(o => {
    const e = taoVat(Object.assign({ y: TT.lan[o.lan] }, o), "xe"); taoBong(e, e.w * .9);
    e.huong = o.lan === "bac" ? -1 : 1; e.v = o.toc; e.latEl.classList.toggle("trai", e.huong < 0); XE.push(e);
  });
  BUS = taoVat({ h: TT.xeBuyt.h, x: 1400, y: TT.lan.bac, w: TT.xeBuyt.w, tu: "bus" }, "xe"); taoBong(BUS, BUS.w * .9);
  BUS.huong = -1; BUS.toc = TT.xeBuyt.toc; BUS.v = BUS.toc; BUS.lan = "bac"; BUS.dung = 0;
  BE.e = taoVat({ h: "be-trai-truoc", x: BE.x, y: BE.y, cao: 100, chan: 0 }, "be an"); BE.e.ten = ""; taoBong(BE.e, 52); BE.e.bong.style.opacity = 0;
  KIKI = taoVat({ h: "kiki", x: BE.x - 60, y: BE.y, w: 52, chan: 0 }, "kiki an"); KIKI.zPlus = 1; taoBong(KIKI, 30); KIKI.bong.style.opacity = 0;
  dungLuoi();
  // sổ từ: mọi từ có trong thị trấn + ảnh đại diện
  [...TT.nha, ...TT.vat, ...TT.nguoi, ...TT.thu, ...TT.xe, { h: TT.xeBuyt.h, tu: "bus" }, { h: "buom", tu: "butterfly" }, { h: "chim-se", tu: "bird" }, { h: "tao", tu: "apple" }, { h: "banh-mi", tu: "bread" }, { h: "banh-kem", tu: "cake" }]
    .forEach(o => { const id = o.tu || TT.tuHinh[o.h]; if (!id || !tuCua(id)) return; if (!ANH_TU[id]) { ANH_TU[id] = o.h; TU_THE_GIOI.push(id); } });
  S.tu = S.tu.filter(id => tuCua(id));
  ganNhap();
  CAM.s = CAM.sDich = Math.max(sNho(), Math.min(.75, sMac()));
  $("#dang-tai").hidden = true;
  requestAnimationFrame(t => { tTruoc = t; vong(t); });
  veManDau(); $("#man-dau").hidden = false;
  // cho phụ huynh/thử nghiệm
  window.TT_GO = { S, BE, CAM, BUS, NGUOI, BUOM, TAO_DAT, VAT, diToi, noiChuyen, vaoGame, chamVat, get cayTao() { return CAY_TAO; } };
}
khoiDong();
})();
