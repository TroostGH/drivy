// app.js — Drivy. UI, navigazione, form, render.
import { initStore, Store, subscribe, getSettings, saveSettings, isFirebase } from './store.js';
import * as S from './stats.js';
import * as Charts from './charts.js';

/* ---------------- Icone (Material) ---------------- */
const P = {
  fuel:'M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5z',
  build:'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
  car:'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z',
  list:'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
  chart:'M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z',
  settings:'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  add:'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  edit:'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  del:'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  close:'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  check:'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  speed:'M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z',
  place:'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z',
  cal:'M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z',
  euro:'M15 18.5c-2.51 0-4.68-1.42-5.76-3.5H15v-2H8.58c-.05-.33-.08-.66-.08-1s.03-.67.08-1H15V9H9.24C10.32 6.92 12.5 5.5 15 5.5c1.61 0 3.09.59 4.23 1.57L21 5.3C19.41 3.87 17.3 3 15 3c-3.92 0-7.24 2.51-8.48 6H3v2h3.06c-.04.33-.06.66-.06 1s.02.67.06 1H3v2h3.52c1.24 3.49 4.56 6 8.48 6 2.31 0 4.41-.87 6-2.3l-1.78-1.77c-1.13.98-2.6 1.57-4.22 1.57z',
  route:'M19 15.18V7c0-2.21-1.79-4-4-4s-4 1.79-4 4v10c0 1.1-.9 2-2 2s-2-.9-2-2V8.82C8.16 8.4 9 7.3 9 6c0-1.66-1.34-3-3-3S3 4.34 3 6c0 1.3.84 2.4 2 2.82V17c0 2.21 1.79 4 4 4s4-1.79 4-4V7c0-1.1.9-2 2-2s2 .9 2 2v8.18c-1.16.42-2 1.52-2 2.82 0 1.66 1.34 3 3 3s3-1.34 3-3c0-1.3-.84-2.4-2-2.82z',
  drop:'M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zm0 18c-3.35 0-6-2.57-6-6.2 0-2.34 1.95-5.44 6-9.14 4.05 3.7 6 6.79 6 9.14 0 3.63-2.65 6.2-6 6.2z',
  swap:'M6.99 11 3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z',
  back:'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  schedule:'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  dark:'M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
  dl:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  up:'M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z',
  info:'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
  trend:'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
  cam:'M12 15.2A3.2 3.2 0 1 0 12 8.8a3.2 3.2 0 0 0 0 6.4zM9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9z',
  chev:'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  expand:'M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z',
  fullscreen:'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
  tune:'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
  calc:'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM8 17H6v-2h2v2zm0-4H6v-2h2v2zm0-4H6V7h2v2zm4 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2zm5 8h-2v-6h2v6zm0-8h-2V7h2v2z',
  bolt:'M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z',
  plug:'M16 7V3h-2v4h-4V3H8v4H7v5.38c0 1.85 1.27 3.4 3 3.86V21h2v-4.76c1.73-.46 3-2.01 3-3.86V7h-1z',
  battery:'M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z',
};
const icon = (n, cls='') => `<svg viewBox="0 0 24 24" fill="currentColor" class="${cls}" aria-hidden="true"><path d="${P[n]||''}"/></svg>`;
const logoMark = `<svg viewBox="0 0 120 120" width="28" height="28" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA62B"/><stop offset="1" stop-color="#F2641B"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#lg)"/><polygon points="32,52 54,52 62,64 26,64" fill="#fff"/><rect x="16" y="62" width="72" height="16" rx="8" fill="#fff"/><circle cx="33" cy="79" r="9" fill="#0B1733"/><circle cx="33" cy="79" r="3.8" fill="#fff"/><circle cx="72" cy="79" r="9" fill="#0B1733"/><circle cx="72" cy="79" r="3.8" fill="#fff"/><circle cx="88" cy="40" r="19" fill="#fff"/><g transform="translate(76,28)" fill="#F2641B"><path d="M15 18.5c-2.51 0-4.68-1.42-5.76-3.5H15v-2H8.58c-.05-.33-.08-.66-.08-1s.03-.67.08-1H15V9H9.24C10.32 6.92 12.5 5.5 15 5.5c1.61 0 3.09.59 4.23 1.57L21 5.3C19.41 3.87 17.3 3 15 3c-3.92 0-7.24 2.51-8.48 6H3v2h3.06c-.04.33-.06.66-.06 1s.02.67.06 1H3v2h3.52c1.24 3.49 4.56 6 8.48 6 2.31 0 4.41-.87 6-2.3l-1.78-1.77c-1.13.98-2.6 1.57-4.22 1.57z"/></g></svg>`;

/* ---------------- Format ---------------- */
const settings0 = getSettings();
const eur = (n, dp=2) => '€ ' + (n||0).toLocaleString('it-IT', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const eur0 = (n) => '€ ' + Math.round(n||0).toLocaleString('it-IT');
const numf = (n, dp=0) => (n||0).toLocaleString('it-IT', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const km = (n) => numf(Math.round(n)) + ' km';
const dShort = (iso) => new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const dFull = (iso) => new Date(iso).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
const monthLabel = (iso) => new Date(iso).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
const parseNum = (v) => { const x = parseFloat(String(v).replace(/\./g,'').replace(',', '.')); return Number.isFinite(x) ? x : (parseFloat(String(v).replace(',','.'))||0); };
const pNum = (v) => {
  let s = String(v).trim();
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); // 1.250,50
  const x = parseFloat(s); return Number.isFinite(x) ? x : 0;
};
// Km e importi: qui il punto seguito da tre cifre separa le migliaia (1.250 =
// milleduecentocinquanta). Non usarla per litri, kWh e prezzi unitari (0.650).
const bigNum = (v) => { const s = String(v).trim(); return pNum(/^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s); };

/* ---------------- Stato app ---------------- */
let route = 'home';
let expandedId = null;
let reportTab = 'generale';
let reportPeriod = 'all';
let reportFrom = null, reportTo = null;
let settings = getSettings();

applyTheme();

/* ---------------- Helpers DOM ---------------- */
const $ = (s, r=document) => r.querySelector(s);
const app = () => document.getElementById('app');

const isActive = (v) => !!v && v.active !== false;
function activeVehicles() { return Store.vehicles().filter(isActive); }
function activeVehicle() {
  const vs = Store.vehicles();
  if (!vs.length) return null;
  const pool = vs.filter(isActive);
  const list = pool.length ? pool : vs;
  let v = list.find((x) => x.id === settings.activeVehicleId);
  if (!v) { v = list[0]; settings = saveSettings({ activeVehicleId: v.id }); }
  return v;
}
function activeEntries() {
  const v = activeVehicle();
  return v ? Store.entriesFor(v.id) : [];
}

/* ---------------- Modalità elettrica ----------------
   Tutto ciò che riguarda l'elettrico passa da qui: se il veicolo selezionato
   non è `Elettrica`, `L(v)` restituisce esattamente le etichette di sempre e
   nessun ramo EV viene eseguito. L'app resta quindi identica a prima finché
   in garage non compare un veicolo elettrico. */
const anyEV = () => Store.vehicles().some(S.isEV);
function L(v) {
  if (!S.isEV(v)) {
    const l100 = settings.consumptionUnit === 'l100';
    return {
      ev: false, icon: 'fuel', qtyIcon: 'drop',
      entry: 'Rifornimento', entryLower: 'rifornimento', entryPlural: 'rifornimenti',
      addSub: 'Carburante, litri e prezzo',
      qtyUnit: 'L', qtyLabel: 'Litri', priceLabel: 'Prezzo / L', priceSuffix: '/L',
      fullLabel: 'Pieno?', countLabel: 'pieni', perFull: 'km/pieno',
      predTitle: 'Prossimo rifornimento', energyWord: 'carburante',
      priceCardTitle: 'Prezzo carburante (€/L)',
      consUnit: l100 ? 'L/100km' : 'km/L', consIsPer100: l100,
      tabLabel: 'Rifornimento',
    };
  }
  const per100 = settings.evUnit === 'kwh100';
  return {
    ev: true, icon: 'bolt', qtyIcon: 'bolt',
    entry: 'Ricarica', entryLower: 'ricarica', entryPlural: 'ricariche',
    addSub: 'Energia, kWh e prezzo',
    qtyUnit: 'kWh', qtyLabel: 'kWh', priceLabel: 'Prezzo / kWh', priceSuffix: '/kWh',
    fullLabel: 'Ricarica completa?', countLabel: 'ricariche', perFull: 'km/ricarica',
    predTitle: 'Prossima ricarica', energyWord: 'energia',
    priceCardTitle: 'Costo energia (€/kWh)',
    consUnit: per100 ? 'kWh/100km' : 'km/kWh', consIsPer100: per100,
    tabLabel: 'Ricarica',
  };
}
// Opzioni di calcolo da passare a stats.js per il veicolo dato.
const evOpts = (v) => (S.isEV(v) ? { ev: true, batteryCapacity: v.batteryCapacity || 0 } : {});

// Filtra i movimenti per il periodo selezionato nel Report
function entriesInPeriod(entries, period) {
  if (!period || period === 'all') return entries;
  const now = new Date();
  if (period === 'ytd') { const s = new Date(now.getFullYear(), 0, 1); return entries.filter((e) => new Date(e.date) >= s); }
  if (period === '12m') { const s = new Date(now.getTime() - 365 * 86400000); return entries.filter((e) => new Date(e.date) >= s); }
  if (period === 'custom') {
    const f = reportFrom ? new Date(reportFrom + 'T00:00:00') : null;
    const t = reportTo ? new Date(reportTo + 'T23:59:59') : null;
    return entries.filter((e) => { const d = new Date(e.date); return (!f || d >= f) && (!t || d <= t); });
  }
  const y = parseInt(period, 10);
  if (!isNaN(y)) return entries.filter((e) => new Date(e.date).getFullYear() === y);
  return entries;
}
const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function defaultRange() {
  const n = new Date();
  return { from: isoDate(new Date(n.getFullYear(), n.getMonth(), 1)), to: isoDate(new Date(n.getFullYear(), n.getMonth()+1, 0)) };
}
function periodLabel(period) {
  if (period === 'all') return 'Tutto';
  if (period === 'ytd') return "Quest'anno";
  if (period === '12m') return 'Ultimi 12 mesi';
  if (period === 'custom') return [reportFrom, reportTo].filter(Boolean).map((d) => dFull(d)).join(' – ');
  return period;
}
function periodSelectHTML() {
  const years = [...new Set(activeEntries().map((e) => new Date(e.date).getFullYear()))].sort((a, b) => b - a);
  const opts = [['all', 'Tutto'], ['ytd', "Quest'anno"], ['12m', 'Ultimi 12 mesi'], ['custom', 'Personalizzato…'], ...years.map((y) => [String(y), String(y)])];
  return `<select class="period-sel" id="period-select" aria-label="Periodo">${opts.map(([v, l]) => `<option value="${v}" ${reportPeriod === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
}

function applyTheme() {
  const t = settings.theme;
  const sys = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = t === 'dark' || (t === 'system' && sys);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); render(); });

/* ---------------- Snackbar ---------------- */
let snackT;
function snack(msg) {
  let el = $('#snackbar');
  if (!el) { el = document.createElement('div'); el.id = 'snackbar'; el.className = 'snackbar'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(snackT); snackT = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------------- Sheet ---------------- */
function openSheet(html, onMount) {
  closeSheet(true);
  const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.id = 'scrim';
  const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet';
  sheet.innerHTML = `<div class="grab"></div><button class="icon-btn close" data-close="1">${icon('close')}</button>${html}`;
  document.body.appendChild(scrim); document.body.appendChild(sheet);
  requestAnimationFrame(() => { scrim.classList.add('show'); sheet.classList.add('show'); });
  scrim.addEventListener('click', () => closeSheet());
  sheet.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
  if (onMount) onMount(sheet);
}
function closeSheet(instant) {
  const scrim = $('#scrim'), sheet = $('#sheet');
  if (!scrim && !sheet) return;
  if (instant) { scrim&&scrim.remove(); sheet&&sheet.remove(); return; }
  scrim&&scrim.classList.remove('show'); sheet&&sheet.classList.remove('show');
  setTimeout(() => { scrim&&scrim.remove(); sheet&&sheet.remove(); }, 300);
}
function confirmSheet(title, msg, danger=true) {
  return new Promise((res) => {
    openSheet(`<h2>${title}</h2><p class="muted" style="margin:0 4px 20px;font-weight:500">${msg}</p>
      <div style="display:flex;gap:10px"><button class="btn tonal full" data-no>Annulla</button>
      <button class="btn ${danger?'danger':'filled'} full" data-yes>Conferma</button></div>`);
    const sh = $('#sheet');
    sh.addEventListener('click', (e) => {
      if (e.target.closest('[data-yes]')) { closeSheet(); res(true); }
      if (e.target.closest('[data-no]')) { closeSheet(); res(false); }
    });
  });
}

/* ============================================================
   RENDER PRINCIPALE
   ============================================================ */
function render() {
  const vehicles = Store.vehicles();
  const titles = { home:'Drivy', report:'Report', garage:'Garage', settings:'Impostazioni' };
  const showFab = (route === 'home' || route === 'report') && activeVehicles().length > 0;

  let body = '';
  if (!vehicles.length && route !== 'garage' && route !== 'settings') body = viewNoVehicle();
  else if (route === 'home') body = viewHome();
  else if (route === 'report') body = viewReport();
  else if (route === 'garage') body = viewGarage();
  else if (route === 'settings') body = viewSettings();

  const appbar = route === 'home'
    ? `<div class="appbar" id="appbar"><span style="display:flex;align-items:center">${logoMark}</span>
        <h1 style="margin-left:10px">Drivy</h1>
        <button class="icon-btn" data-act="toggle-theme" title="Tema">${icon('dark')}</button></div>`
    : `<div class="appbar" id="appbar"><h1>${titles[route]}</h1>
        ${route==='report'?periodSelectHTML():''}</div>`;

  app().innerHTML = `${appbar}<div class="view view-enter" id="view">${body}</div>
    ${showFab ? `<button class="fab" data-act="add">${icon('add')} Aggiungi</button>` : ''}
    <nav class="bottomnav"><div class="inner">
      ${navItem('home','list','Storico')}
      ${navItem('report','chart','Report')}
      ${navItem('garage','car','Garage')}
      ${navItem('settings','settings','Impostazioni')}
    </div></nav>`;

  // charts / carosello dopo il mount
  if (route === 'report') requestAnimationFrame(drawReportCharts);
  if (route === 'home') requestAnimationFrame(initHomeCarousel);
  // scroll shadow appbar
  const view = $('#view');
  const bar = $('#appbar');
  const onScroll = () => bar && bar.classList.toggle('scrolled', window.scrollY > 6);
  window.onscroll = onScroll; onScroll();
}
function navItem(r, ic, label) {
  return `<button class="navitem ${route===r?'active':''}" data-nav="${r}">
    <span class="pill">${icon(ic)}</span><span>${label}</span></button>`;
}

/* ============================================================
   VIEW: Nessun veicolo
   ============================================================ */
function viewNoVehicle() {
  return `<div class="empty" style="margin-top:40px">${icon('car')}
    <p>Nessun veicolo</p>
    <p class="muted" style="font-weight:500;margin-top:-6px">Aggiungi la tua auto per iniziare a monitorare costi e consumi.</p>
    <button class="btn filled" data-act="add-vehicle" style="margin-top:16px">${icon('add')} Aggiungi veicolo</button></div>`;
}

/* ============================================================
   VIEW: HOME / Storico
   ============================================================ */
function viewHome() {
  const actives = activeVehicles();
  if (!actives.length) {
    return `<div class="empty" style="margin-top:40px">${icon('car')}
      <p>Nessun veicolo attivo</p>
      <p class="muted" style="font-weight:500;margin-top:-6px">Attiva un veicolo dal Garage per vederne storico e report.</p>
      <button class="btn filled" data-nav="garage" style="margin-top:16px">${icon('car')} Vai al Garage</button></div>`;
  }
  let v = actives.find((x)=>x.id===settings.activeVehicleId);
  if (!v) { v = actives[0]; settings = saveSettings({ activeVehicleId: v.id }); }
  const idx = actives.findIndex((x)=>x.id===v.id);

  let top;
  if (actives.length > 1) {
    top = `<div class="hero-carousel">
      <div class="hero-track" id="hero-track">${actives.map((veh)=>heroCardHTML(veh)).join('')}</div>
      <div class="hero-dots" id="hero-dots">${actives.map((_,i)=>`<span class="dot ${i===idx?'on':''}"></span>`).join('')}</div>
    </div>`;
  } else {
    top = heroCardHTML(v);
  }
  return top + `<div id="home-details">${homeDetailsHTML(v)}</div>`;
}
function heroCardHTML(v) {
  const sum = S.summary(Store.entriesFor(v.id), v);
  return `<div class="hero">
    ${v.photo ? `<img class="photo" src="${v.photo}" alt="" onerror="this.style.display='none'">` : ''}
    <div class="grad"></div>
    ${v.plate ? `<span class="badge">${v.plate}</span>` : ''}
    <div class="content">
      <p class="vname">${v.name||'Auto'}</p>
      <p class="vmodel">${v.model||''} ${v.fuelType?'· '+v.fuelType:''}</p>
      <div class="vodo">${icon('speed')}<b>${numf(sum.lastOdo)}</b><span>km</span></div>
    </div></div>`;
}
function homeDetailsHTML(v) {
  const entries = Store.entriesFor(v.id);
  const sum = S.summary(entries, v);
  const lb = L(v), opt = evOpts(v);
  const life = S.lifetimeConsumption(entries.filter((e)=>e.type==='fuel'), opt);
  const pred = S.nextRefuel(entries.filter((e)=>e.type==='fuel'), opt);
  const consVal = `${numf(lb.consIsPer100 ? life.l100 : life.kml, 1)} <small>${lb.consUnit}</small>`;

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const monthSpend = entries.filter((e)=>{const d=new Date(e.date);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`===monthKey;}).reduce((a,e)=>a+(e.cost||0),0);
  const yearNum = now.getFullYear();
  const yearSpend = entries.filter((e)=>new Date(e.date).getFullYear()===yearNum).reduce((a,e)=>a+(e.cost||0),0);

  let predBanner = '';
  if (pred) {
    const dl = pred.daysLeft;
    const when = dl <= 0 ? 'A breve' : (dl === 1 ? 'Domani' : `Tra ${dl} giorni`);
    predBanner = `<div class="predict">
      <div class="pi">${icon('schedule')}</div>
      <div><div class="t1">${lb.predTitle}</div><div class="t2">≈ ${km(pred.odometer)} · ~${pred.avgKm} ${lb.perFull}</div></div>
      <div class="when">${when}<small>${dShort(pred.date)}</small></div></div>`;
  }

  const stats = `<div class="stats-grid">
    <div class="stat tile-fuel stat-link" data-act="goto-report" data-rtab="rifornimento" data-rperiod="all" data-focus="rc-cons"><div class="lab"><span class="d">${icon(lb.qtyIcon)}</span>Consumo reale</div>
      <div class="val">${consVal}</div><div class="sub2">media su ${life.n} ${lb.countLabel}</div></div>
    <div class="stat tile-primary stat-link" data-act="goto-report" data-rtab="generale" data-rperiod="12m" data-focus="rc-monthly"><div class="lab"><span class="d">${icon('cal')}</span>Questo mese</div>
      <div class="val">${eur0(monthSpend)}</div><div class="sub2">${monthLabel(now.toISOString())}</div></div>
    <div class="stat tile-tert stat-link" data-act="goto-report" data-rtab="generale" data-rperiod="all" data-focus="rc-cpk"><div class="lab"><span class="d">${icon('route')}</span>Costo / km</div>
      <div class="val">${eur(sum.costPerKm,3)}</div><div class="sub2">${km(sum.distance)} totali</div></div>
    <div class="stat tile-maint stat-link" data-act="goto-report" data-rtab="generale" data-rperiod="ytd" data-focus="rc-monthly"><div class="lab"><span class="d">${icon('euro')}</span>Quest'anno</div>
      <div class="val">${eur0(yearSpend)}</div><div class="sub2">anno ${yearNum}</div></div>
  </div>`;

  return predBanner + stats + timelineHTML(entries, v);
}
function currentSlideIndex(track) {
  const c = track.scrollLeft + track.clientWidth/2;
  let best=0, bestD=Infinity;
  for (let i=0;i<track.children.length;i++){
    const el = track.children[i];
    const center = el.offsetLeft + el.offsetWidth/2;
    const d = Math.abs(center - c);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
function initHomeCarousel() {
  const track = document.getElementById('hero-track');
  if (!track) return;
  const actives = activeVehicles();
  let idx = actives.findIndex((x)=>x.id===settings.activeVehicleId);
  if (idx < 0) idx = 0;
  const slide = track.children[idx];
  if (slide) {
    const prev = track.style.scrollBehavior; track.style.scrollBehavior = 'auto';
    track.scrollLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth)/2;
    track.style.scrollBehavior = prev || '';
  }
  let t;
  track.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const i = currentSlideIndex(track);
      const dots = document.getElementById('hero-dots');
      if (dots) [...dots.children].forEach((d,j)=>d.classList.toggle('on', j===i));
      const veh = actives[i];
      if (!veh || veh.id === settings.activeVehicleId) return;
      settings = saveSettings({ activeVehicleId: veh.id });
      const det = document.getElementById('home-details');
      if (det) det.innerHTML = homeDetailsHTML(veh);
    }, 90);
  }, { passive: true });
}

function entryTitle(e) {
  // La distinzione la fa il movimento stesso (`unit`), non il veicolo: così
  // uno storico resta leggibile correttamente anche fuori dal contesto.
  if (e.type === 'fuel') return S.isCharge(e) ? 'Ricarica' : 'Rifornimento';
  return e.subtype || 'Manutenzione';
}
// Meta-riga condivisa da entryHTML ed entryStaticHTML.
function entryMeta(e) {
  const meta = [`<span class="m">${icon('speed')}${km(e.odometer)}</span>`];
  if (e.type === 'fuel') {
    const charge = S.isCharge(e), q = S.qty(e), p = S.unitPrice(e);
    if (q) meta.push(`<span class="m">${icon(charge?'bolt':'drop')}${numf(q,2)} ${charge?'kWh':'L'}</span>`);
    if (p) meta.push(`<span class="m">${icon('euro')}${numf(p,3)}${charge?'/kWh':'/L'}</span>`);
    if (charge && e.source) meta.push(`<span class="m">${icon('plug')}${e.source}${e.station?` · ${e.station}`:''}</span>`);
  } else if (e.note) {
    meta.push(`<span class="m">${e.note}</span>`);
  }
  return meta.join('');
}
function timelineHTML(entries, v) {
  if (!entries.length) return `<div class="empty">${icon('list')}<p>Nessuna spesa registrata</p></div>`;
  const sorted = [...entries].sort((a,b)=>a.date<b.date?1:-1);
  let html = '<div class="tl">'; let curMonth = '';
  for (const e of sorted) {
    const mk = monthLabel(e.date);
    if (mk !== curMonth) { curMonth = mk; html += `<div class="month-h">${mk}</div>`; }
    html += entryHTML(e);
  }
  return html + '</div>';
}
function entryHTML(e) {
  const fuel = e.type === 'fuel';
  const ic = fuel ? (S.isCharge(e) ? 'bolt' : 'fuel') : 'build';
  const expanded = expandedId === e.id;
  return `<div class="entry" data-entry="${e.id}">
    <div class="ic ${fuel?'ic-fuel':'ic-maint'}">${icon(ic)}</div>
    <div class="body">
      <div class="r1"><span class="ttl">${entryTitle(e)}${e.reconstructed?`<span class="badge-recon" title="Rifornimento ricostruito per colmare lo storico iniziale">${icon('schedule')}Ricostruito</span>`:''}</span><span class="cost">${eur(e.cost)}</span></div>
      <div class="r2">${entryMeta(e)}<span class="date" style="margin-left:auto">${dShort(e.date)}</span></div>
    </div></div>
    ${expanded ? `<div class="entry-actions">
      <button class="btn text" data-act="edit-entry" data-id="${e.id}">${icon('edit')} Modifica</button>
      <button class="btn text" data-act="del-entry" data-id="${e.id}" style="color:var(--error)">${icon('del')} Elimina</button>
    </div>` : ''}`;
}
function entryStaticHTML(e) {
  const fuel = e.type === 'fuel';
  const ic = fuel ? (S.isCharge(e) ? 'bolt' : 'fuel') : 'build';
  return `<div class="entry" style="cursor:default">
    <div class="ic ${fuel?'ic-fuel':'ic-maint'}">${icon(ic)}</div>
    <div class="body">
      <div class="r1"><span class="ttl">${entryTitle(e)}${e.reconstructed?`<span class="badge-recon" title="Rifornimento ricostruito per colmare lo storico iniziale">${icon('schedule')}Ricostruito</span>`:''}</span><span class="cost">${eur(e.cost)}</span></div>
      <div class="r2">${entryMeta(e)}<span class="date" style="margin-left:auto">${dShort(e.date)}</span></div>
    </div></div>`;
}
function openVehicleHistory(id) {
  const v = Store.vehicles().find((x)=>x.id===id);
  if (!v) return;
  const entries = Store.entriesFor(id);
  const sum = S.summary(entries, v);
  const sorted = [...entries].sort((a,b)=>a.date<b.date?1:-1);
  let tl;
  if (!sorted.length) tl = `<div class="empty">${icon('list')}<p>Nessuna spesa registrata</p></div>`;
  else {
    let cur=''; tl = '<div class="tl">';
    for (const e of sorted) {
      const mk = monthLabel(e.date);
      if (mk!==cur) { cur=mk; tl += `<div class="month-h">${mk}</div>`; }
      tl += entryStaticHTML(e);
    }
    tl += '</div>';
  }
  const sub = [v.model, km(sum.lastOdo), eur0(sum.total)+' totali', sum.nTotal+' movimenti'].filter(Boolean).join(' · ');
  openSheet(`
    <h2 style="margin-bottom:2px">${v.name||'Auto'}${isActive(v)?'':' <span class="badge-soft" style="margin-left:4px">archiviata</span>'}</h2>
    <div class="muted" style="margin:0 4px 14px;font-weight:600;font-size:13px">${sub}</div>
    ${tl}`);
}

/* ============================================================
   VIEW: REPORT
   ============================================================ */
function viewReport() {
  const v = activeVehicle();
  const entries = entriesInPeriod(activeEntries(), reportPeriod);
  const sum = S.summary(entries, reportPeriod==='all' ? v : null);
  const fuelE = entries.filter((e)=>e.type==='fuel');
  const lb = L(v), opt = evOpts(v);
  const life = S.lifetimeConsumption(fuelE, opt);
  const recent = lb.ev ? S.recentConsumptionEV(fuelE, 5, opt) : S.avgOfLast(S.consumptionSeries(fuelE, opt), 5);
  const cMain = numf(lb.consIsPer100 ? life.l100 : life.kml, 1);
  const cUnit = lb.consUnit;
  const cRec = numf(lb.consIsPer100 ? recent.l100 : recent.kml, 1);

  const tabs = ['generale','rifornimento','manutenzione'];
  const tabLabels = { generale:'Generale', rifornimento:lb.tabLabel, manutenzione:'Manutenzione' };
  let tabsHTML = `<div class="tabs">${tabs.map((t)=>`<button class="tab ${reportTab===t?'on':''}" data-tab="${t}">${tabLabels[t]}</button>`).join('')}</div>`;

  let content = '';
  if (reportTab === 'generale') {
    const fullBtn = S.odometerSeries(entries).length
      ? `<button class="icon-btn" data-act="odo-expand" title="Espandi" aria-label="Espandi grafico contachilometri">${icon('fullscreen')}</button>` : '';
    content = `
    <div class="stats-grid">
      <div class="stat tile-primary"><div class="lab"><span class="d">${icon('euro')}</span>Costo totale</div><div class="val">${eur0(sum.total)}</div><div class="sub2">${sum.nTotal} movimenti</div></div>
      <div class="stat tile-tert"><div class="lab"><span class="d">${icon('route')}</span>Distanza</div><div class="val">${numf(sum.distance)} <small>km</small></div><div class="sub2">${numf(Math.round(sum.distance/Math.max(1,sum.days/30.44)))} km/mese</div></div>
      <div class="stat tile-fuel" id="rc-cpk"><div class="lab"><span class="d">${icon('speed')}</span>Costo / km</div><div class="val">${eur(sum.costPerKm,3)}</div><div class="sub2">${lb.energyWord} ${eur(sum.fuelPerKm,3)}</div></div>
      <div class="stat tile-maint"><div class="lab"><span class="d">${icon('cal')}</span>Costo / mese</div><div class="val">${eur0(sum.costPerMonth)}</div><div class="sub2">${eur(sum.costPerDay)}/giorno</div></div>
    </div>
    <div class="card elev" id="rc-monthly"><div class="card-title"><span class="ti">${icon('chart')}</span>Spese mensili</div>
      <div class="chart-wrap" style="height:220px"><canvas id="ch-monthly"></canvas></div>
      <div class="legend"><span><i style="background:var(--fuel)"></i>${lb.entry}</span><span><i style="background:var(--maint)"></i>Manutenzione</span></div>
    </div>
    <div class="card elev"><div class="card-title"><span class="ti">${icon('euro')}</span>Ripartizione costi</div>
      <div class="donut-row">
        <div class="chart-wrap donut-c"><canvas id="ch-donut"></canvas></div>
        <div class="donut-legend">
          ${donutLegend(lb.entry,'var(--fuel)',sum.fuelCost,sum.total)}
          ${donutLegend('Manutenzione','var(--maint)',sum.maintCost,sum.total)}
        </div>
      </div>
    </div>
    <div class="card elev"><div class="card-title"><span class="ti">${icon('trend')}</span>Contachilometri
      ${fullBtn}</div>
      <div class="chart-wrap" style="height:200px"><canvas id="ch-odo"></canvas></div></div>`;
  } else if (reportTab === 'rifornimento') {
    const prices = S.priceSeries(fuelE);
    // Il prezzo medio va pesato sull'energia, non sul numero di movimenti:
    // altrimenti una ricarica d'emergenza da 5 kWh in autostrada peserebbe
    // quanto un pieno da 50 kWh fatto a casa.
    const totQty = fuelE.reduce((a,e)=>a+S.paidQty(e),0);
    const totCost = fuelE.reduce((a,e)=>a+(e.cost||0),0);
    const avgPrice = totQty > 0 ? totCost/totQty
      : (prices.length ? prices.reduce((a,p)=>a+p.price,0)/prices.length : 0);
    content = `
    <div class="card" style="background:var(--fuel-container);color:var(--on-fuel-container)">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><div style="font-size:13px;font-weight:700;opacity:.8">Consumo medio reale</div>
          <div style="font-size:34px;font-weight:800;letter-spacing:-1px;margin-top:2px">${cMain} <span style="font-size:16px">${cUnit}</span></div>
          <div style="font-size:12.5px;font-weight:600;opacity:.8;margin-top:2px">ultimi 5 ${lb.countLabel}: ${cRec} ${cUnit}</div></div>
        <div style="text-align:right;font-size:13px;font-weight:600">
          <div>${numf(sum.litersTotal,0)} ${lb.qtyUnit} totali</div><div style="opacity:.8">${sum.nFuel} ${lb.entryPlural}</div>
          <div style="opacity:.8">media ${eur(avgPrice,3)}${lb.priceSuffix}</div></div>
      </div></div>
    ${lb.ev ? evExtraCards(fuelE, v, sum) : ''}
    <div class="card elev" id="rc-cons"><div class="card-title"><span class="ti">${icon(lb.qtyIcon)}</span>Andamento consumo (${cUnit})</div>
      <div class="chart-wrap" style="height:200px"><canvas id="ch-cons"></canvas></div></div>
    <div class="card elev"><div class="card-title"><span class="ti">${icon('euro')}</span>${lb.priceCardTitle}</div>
      <div class="chart-wrap" style="height:200px"><canvas id="ch-price"></canvas></div></div>`;
  } else {
    const maintE = entries.filter((e)=>e.type==='maintenance');
    const bd = S.maintenanceBreakdown(maintE);
    const maxC = bd.length ? bd[0].cost : 1;
    const totM = maintE.reduce((a,e)=>a+(e.cost||0),0);
    content = `
    <div class="stats-grid">
      <div class="stat tile-maint"><div class="lab"><span class="d">${icon('build')}</span>Totale manutenzione</div><div class="val">${eur0(totM)}</div><div class="sub2">${maintE.length} interventi</div></div>
      <div class="stat tile-primary"><div class="lab"><span class="d">${icon('route')}</span>Costo / 1000km</div><div class="val">${eur(totM/Math.max(1,sum.distance)*1000,1)}</div><div class="sub2">solo manutenzione</div></div>
    </div>
    <div class="card elev"><div class="card-title"><span class="ti">${icon('tune')}</span>Per tipologia</div>
      ${bd.map((b)=>{
        const cnt = maintE.filter((e)=>(e.subtype||'Altro')===b.subtype).length;
        return `<div class="maint-row" data-act="maint-detail" data-sub="${b.subtype}">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:700;margin-bottom:5px">
          <span>${b.subtype} <span class="muted" style="font-weight:600">· ${cnt}</span></span>
          <span style="display:flex;align-items:center;gap:3px">${eur0(b.cost)}${icon('chev','chv')}</span></div>
        <div style="height:8px;border-radius:6px;background:var(--surface-container-high);overflow:hidden"><div style="height:100%;width:${Math.max(4,b.cost/maxC*100)}%;background:var(--maint);border-radius:6px"></div></div>
      </div>`;}).join('')}
    </div>`;
  }
  let rangeBar = '';
  if (reportPeriod === 'custom') {
    rangeBar = `<div class="range-bar">
      <div class="rb-dates">
        <label>Da<input type="date" class="input" id="range-from" value="${reportFrom||''}"></label>
        <label>A<input type="date" class="input" id="range-to" value="${reportTo||''}"></label>
      </div>
      <div class="rb-quick">
        <button type="button" class="fchip" data-act="range-this-month">Questo mese</button>
        <button type="button" class="fchip" data-act="range-last-month">Mese scorso</button>
      </div>
    </div>`;
  }
  const vehLabel = activeVehicles().length > 1
    ? `<div class="report-veh">${icon('car')}<span>${v.name||'Auto'}</span></div>` : '';
  return tabsHTML + vehLabel + rangeBar + content;
}
function donutLegend(label, color, value, total) {
  const pct = total>0 ? Math.round(value/total*100) : 0;
  return `<div style="display:flex;align-items:center;gap:10px;padding:7px 0">
    <i style="width:12px;height:12px;border-radius:4px;background:${color};display:inline-block;flex-shrink:0"></i>
    <span style="font-weight:700;font-size:14px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${label}</span>
    <span style="font-weight:800;flex-shrink:0">${eur0(value)}</span>
    <span class="muted" style="font-size:12px;font-weight:700;width:38px;text-align:right;flex-shrink:0">${pct}%</span></div>`;
}
/* ---- Card aggiuntive del Report, solo per veicoli elettrici ---- */
function evExtraCards(chargeEntries, v, sum) {
  const bd = S.sourceBreakdown(chargeEntries);
  let cards = '';

  if (bd.rows.length) {
    const maxK = bd.rows[0].kwh || 1;
    cards += `<div class="card elev"><div class="card-title"><span class="ti">${icon('plug')}</span>Energia per fonte</div>
      ${bd.rows.map((r)=>`<div class="maint-row" style="cursor:default">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:700;margin-bottom:5px">
          <span>${r.source} <span class="muted" style="font-weight:600">· ${r.n}</span></span>
          <span>${numf(r.kwh,0)} kWh <span class="muted" style="font-weight:600">· ${eur(r.pricePerKwh,3)}/kWh</span></span></div>
        <div style="height:8px;border-radius:6px;background:var(--surface-container-high);overflow:hidden"><div style="height:100%;width:${Math.max(4,r.kwh/maxK*100)}%;background:var(--fuel);border-radius:6px"></div></div>
      </div>`).join('')}
      <div class="muted" style="font-size:12.5px;font-weight:600;padding:6px 2px 0">Media pesata ${eur(bd.avgPrice,3)}/kWh su ${numf(bd.totKwh,0)} kWh</div>
    </div>`;
  }

  const eff = S.chargeEfficiency(chargeEntries, v.batteryCapacity || 0);
  if (eff) {
    cards += `<div class="card elev"><div class="card-title"><span class="ti">${icon('battery')}</span>Efficienza di ricarica</div>
      <div style="display:flex;align-items:baseline;gap:8px;padding:2px 2px 6px">
        <span style="font-size:30px;font-weight:800;letter-spacing:-1px">${numf(eff.eff*100,1)}%</span>
        <span class="muted" style="font-weight:600;font-size:13px">su ${eff.n} ricariche con % batteria</span></div>
      <div class="muted" style="font-size:12.5px;font-weight:500;line-height:1.4">
        ${numf(eff.into,0)} kWh entrati in batteria su ${numf(eff.drawn,0)} kWh pagati.
        La differenza è dispersa dal caricatore di bordo e dal condizionamento della batteria.</div>
    </div>`;
  }

  // Confronto col termico: ha senso solo se in garage c'è un'auto a carburante
  // con abbastanza dati. Confronta il costo della sola energia, non i totali.
  const thermal = Store.vehicles()
    .filter((x)=>!S.isEV(x) && x.id!==v.id)
    .map((x)=>({ v:x, sum:S.summary(Store.entriesFor(x.id), x) }))
    .filter((x)=>x.sum.distance>1000 && x.sum.fuelPerKm>0)
    .sort((a,b)=>b.sum.distance-a.sum.distance)[0];
  if (thermal && sum.fuelPerKm > 0) {
    const evC = sum.fuelPerKm*100, thC = thermal.sum.fuelPerKm*100;
    const diff = thC - evC, pct = thC>0 ? diff/thC*100 : 0;
    const better = diff > 0;
    cards += `<div class="card elev"><div class="card-title"><span class="ti">${icon('swap')}</span>Confronto con ${thermal.v.name||'il termico'}</div>
      <div style="display:flex;gap:10px;padding:2px 0 8px">
        <div style="flex:1"><div class="muted" style="font-size:11px;font-weight:700">ELETTRICA</div><div style="font-weight:800;font-size:19px">${eur(evC,2)}<span class="muted" style="font-size:12px;font-weight:600">/100km</span></div></div>
        <div style="flex:1"><div class="muted" style="font-size:11px;font-weight:700">${(thermal.v.name||'TERMICO').toUpperCase()}</div><div style="font-weight:800;font-size:19px">${eur(thC,2)}<span class="muted" style="font-size:12px;font-weight:600">/100km</span></div></div>
      </div>
      <div style="font-size:13px;font-weight:600;color:${better?'var(--fuel)':'var(--error)'}">
        ${better?'Risparmi':'Spendi'} ${eur(Math.abs(diff),2)} ogni 100 km (${numf(Math.abs(pct),0)}%)</div>
      <div class="muted" style="font-size:12px;font-weight:500;margin-top:4px">Solo costo dell'energia, manutenzione esclusa.</div>
    </div>`;
  }
  return cards;
}

function openMaintDetail(sub) {
  const entries = entriesInPeriod(activeEntries(), reportPeriod);
  const list = entries.filter((e)=>e.type==='maintenance' && (e.subtype||'Altro')===sub)
    .sort((a,b)=>a.date<b.date?1:-1);
  const total = list.reduce((a,e)=>a+(e.cost||0),0);
  const rows = list.map((e)=>`
    <div class="entry" data-act="edit-entry" data-id="${e.id}">
      <div class="ic ic-maint">${icon('build')}</div>
      <div class="body">
        <div class="r1"><span class="ttl">${dFull(e.date)}</span><span class="cost">${eur(e.cost)}</span></div>
        <div class="r2"><span class="m">${icon('speed')}${km(e.odometer)}</span>${e.note?`<span class="m">${e.note}</span>`:''}</div>
      </div></div>`).join('');
  openSheet(`
    <h2 style="margin-bottom:2px">${sub}</h2>
    <div class="muted" style="margin:0 4px 14px;font-weight:600;font-size:13px">${list.length} ${list.length===1?'intervento':'interventi'} · ${eur0(total)}</div>
    <div class="tl">${rows || `<div class="empty">${icon('list')}<p>Nessun intervento</p></div>`}</div>`);
}
function drawOdoChart(id, entries, opts) {
  Charts.timeLine(id, S.odometerSeries(entries).map((p)=>({ x:+new Date(p.date), y:p.odometer })),
    { color:getComputedStyle(document.body).getPropertyValue('--primary').trim(), tipFmt:(v)=>km(v), ...opts });
}

/* ---- Contachilometri a tutto schermo, in orizzontale ----
   Dove il browser lo permette (Android) si va a schermo intero e si blocca
   l'orientamento. Altrove lo schermo resta verticale ed è il CSS di
   .chart-full a ruotare la vista: basta girare il telefono. */
let closeOdoFull = null;
function openOdoFull() {
  if (closeOdoFull) return;
  const opener = document.activeElement;
  const scrollY = window.scrollY;
  const v = activeVehicle();
  const el = document.createElement('div');
  el.className = 'chart-full';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Contachilometri');
  el.innerHTML = `
    <div class="cf-head"><div class="cf-title">Contachilometri <span class="muted cf-sub"></span></div>
      <button class="icon-btn" data-act="odo-close" title="Chiudi" aria-label="Chiudi">${icon('close')}</button></div>
    <div class="cf-body"><canvas id="ch-odo-full"></canvas></div>`;
  $('.cf-sub', el).textContent = [v.name, periodLabel(reportPeriod)].filter(Boolean).join(' · ');
  document.body.appendChild(el);
  $('[data-act="odo-close"]', el).focus({ preventScroll:true });
  drawOdoChart('ch-odo-full', entriesInPeriod(activeEntries(), reportPeriod), { yFmt:(n)=>numf(n), expanded:true });

  // Il tasto indietro di Android esce dallo schermo intero: vale come la X.
  const onFs = () => { if (!document.fullscreenElement) close(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function close() {
    if (!closeOdoFull) return;
    closeOdoFull = null;
    document.removeEventListener('fullscreenchange', onFs);
    document.removeEventListener('keydown', onKey);
    Charts.destroy('ch-odo-full');
    el.remove();
    // Tornando in verticale la pagina si reimpagina: si rimette dov'era.
    const restore = () => window.scrollTo(0, scrollY);
    window.addEventListener('resize', restore);
    setTimeout(() => window.removeEventListener('resize', restore), 1000);
    if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    restore();
    if (opener && opener.isConnected) opener.focus({ preventScroll:true });
  }
  closeOdoFull = close;
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('keydown', onKey);
  goLandscape();
}
async function goLandscape() {
  try {
    // A schermo intero va la pagina, non il riquadro: sull'elemento a schermo
    // intero il browser forza transform:none e la rotazione CSS non varrebbe.
    await document.documentElement.requestFullscreen({ navigationUI:'hide' });
    if (!closeOdoFull) return document.exitFullscreen(); // chiuso nel frattempo
    await screen.orientation.lock('landscape');
  } catch { /* non supportato: ci pensa la rotazione via CSS */ }
}
function drawReportCharts() {
  const entries = entriesInPeriod(activeEntries(), reportPeriod);
  const fuelE = entries.filter((e)=>e.type==='fuel');
  const cv = (n)=>getComputedStyle(document.body).getPropertyValue(n).trim();
  const veh = activeVehicle();
  const lb = L(veh), opt = evOpts(veh);
  if (reportTab === 'generale') {
    Charts.monthlyBars('ch-monthly', S.monthly(entries), lb.entry);
    const sum = S.summary(entries, reportPeriod==='all'?veh:null);
    Charts.donut('ch-donut', [
      { label:lb.entry, value:sum.fuelCost, color:cv('--fuel') },
      { label:'Manutenzione', value:sum.maintCost, color:cv('--maint') },
    ]);
    drawOdoChart('ch-odo', entries, { yFmt:(v)=>numf(v/1000)+'k' });
  } else if (reportTab === 'rifornimento') {
    const series = S.consumptionSeries(fuelE, opt);
    Charts.timeLine('ch-cons', series.map((p)=>({ x:+new Date(p.date), y: lb.consIsPer100?p.l100:p.kml })),
      { color:cv('--fuel'), tipFmt:(v)=>numf(v,1)+' '+lb.consUnit });
    const prices = S.priceSeries(fuelE);
    Charts.timeLine('ch-price', prices.map((p)=>({ x:+new Date(p.date), y:p.price })),
      { color:cv('--tertiary'), tipFmt:(v)=>eur(v,3)+lb.priceSuffix });
  }
}

/* ============================================================
   VIEW: GARAGE
   ============================================================ */
function viewGarage() {
  const vs = Store.vehicles();
  let cards = vs.map((v) => {
    const en = Store.entriesFor(v.id);
    const sum = S.summary(en, v);
    const isAct = isActive(v);
    return `<div class="card elev" data-act="${isAct?'select-vehicle':'view-vehicle'}" data-id="${v.id}" style="padding:0;overflow:hidden;cursor:pointer">
      <div class="hero" style="margin:0;border-radius:0;min-height:150px${isAct?'':';opacity:.72'}">
        ${v.photo?`<img class="photo" src="${v.photo}" onerror="this.style.display='none'">`:''}
        <div class="grad"></div>
        ${isAct?`<span class="badge" style="background:var(--primary);color:#fff">ATTIVA</span>`:`<span class="badge" style="background:rgba(20,20,24,.62);color:#fff">ARCHIVIATA</span>`}
        <button class="icon-btn" data-act="edit-vehicle" data-id="${v.id}" style="position:absolute;top:8px;right:8px;z-index:3;color:#fff;background:rgba(0,0,0,.35)">${icon('edit')}</button>
        <div class="content" style="min-height:150px">
          <p class="vname" style="font-size:20px">${v.name}</p>
          <p class="vmodel">${v.model||''}</p>
        </div></div>
      <div style="display:flex;padding:12px 16px;gap:8px">
        <div style="flex:1"><div class="muted" style="font-size:11px;font-weight:700">CONTACHILOMETRI</div><div style="font-weight:800">${km(sum.lastOdo)}</div></div>
        <div style="flex:1"><div class="muted" style="font-size:11px;font-weight:700">SPESA TOTALE</div><div style="font-weight:800">${eur0(sum.total)}</div></div>
        <div style="flex:1"><div class="muted" style="font-size:11px;font-weight:700">MOVIMENTI</div><div style="font-weight:800">${sum.nTotal}</div></div>
      </div></div>`;
  }).join('');
  return cards + `<button class="btn tonal full" data-act="add-vehicle" style="margin-top:6px;padding:16px">${icon('add')} Aggiungi veicolo</button>`;
}

/* ============================================================
   VIEW: IMPOSTAZIONI
   ============================================================ */
function viewSettings() {
  const fb = isFirebase();
  const totalEntries = Store.entries().length;
  const ev = anyEV();
  // Le sezioni elettriche compaiono solo quando in garage esiste un'auto
  // elettrica: finché non c'è, le Impostazioni sono quelle di sempre.
  const evUnitCard = !ev ? '' : `
  <div class="card"><div class="card-title"><span class="ti">${icon('bolt')}</span>Unità di consumo — elettrico</div>
    <div class="seg">
      <button data-set="evunit" data-val="kwh100" class="${settings.evUnit==='kwh100'?'on':''}">kWh/100km</button>
      <button data-set="evunit" data-val="kmkwh" class="${settings.evUnit==='kmkwh'?'on':''}">km/kWh</button>
    </div></div>`;
  const tariffCard = !ev ? '' : `
  <div class="card"><div class="card-title"><span class="ti">${icon('plug')}</span>Tariffe di ricarica</div>
    <p class="muted" style="font-size:12.5px;font-weight:500;margin:0 2px 10px;line-height:1.4">
      Le fonti con un prezzo salvato compilano da sole il costo della ricarica. Lascia vuoto per farlo chiedere ogni volta.</p>
    ${S.CHARGE_SOURCES.map((s)=>{
      const t = S.tariffFor(settings.evTariffs, s);
      return `<div class="tariff-row">
        <span class="tl">${s}</span>
        <input class="input tariff-in" inputmode="decimal" data-tariff="${s}" value="${t===null?'':numf(t,4).replace(/,?0+$/,'')}" placeholder="chiedi">
        <span class="tu">€/kWh</span></div>`;
    }).join('')}
    <div class="muted" style="font-size:12px;font-weight:500;margin-top:8px;line-height:1.4">
      Il prezzo viene copiato nel movimento al salvataggio: modificarlo qui non altera lo storico.</div>
  </div>`;
  return `
  <div class="card"><div class="card-title"><span class="ti">${icon('drop')}</span>Unità di consumo${ev?' — termico':''}</div>
    <div class="seg">
      <button data-set="unit" data-val="l100" class="${settings.consumptionUnit==='l100'?'on':''}">L/100km</button>
      <button data-set="unit" data-val="kml" class="${settings.consumptionUnit==='kml'?'on':''}">km/L</button>
    </div></div>
  ${evUnitCard}${tariffCard}
  <div class="card"><div class="card-title"><span class="ti">${icon('dark')}</span>Tema</div>
    <div class="seg">
      <button data-set="theme" data-val="system" class="${settings.theme==='system'?'on':''}">Sistema</button>
      <button data-set="theme" data-val="light" class="${settings.theme==='light'?'on':''}">Chiaro</button>
      <button data-set="theme" data-val="dark" class="${settings.theme==='dark'?'on':''}">Scuro</button>
    </div></div>
  <div class="card"><div class="card-title"><span class="ti">${icon('dl')}</span>Dati</div>
    <div class="list-row" data-act="export-json"><div class="lr-ic">${icon('dl')}</div><div style="flex:1"><div style="font-weight:700">Esporta backup (JSON)</div><div class="muted" style="font-size:12.5px">Tutti i veicoli e i movimenti</div></div>${icon('chev')}</div>
    <div class="divider"></div>
    <div class="list-row" data-act="import-csv"><div class="lr-ic">${icon('up')}</div><div style="flex:1"><div style="font-weight:700">Importa CSV Drivvo</div><div class="muted" style="font-size:12.5px">Aggiungi movimenti da un export Drivvo</div></div>${icon('chev')}</div>
  </div>
  <div class="card"><div class="card-title"><span class="ti">${icon('info')}</span>Informazioni</div>
    <div style="display:flex;justify-content:space-between;padding:8px 4px;font-size:14px"><span class="muted">Archiviazione</span><span class="badge-soft">${fb?'Firebase (cloud)':'Locale (browser)'}</span></div>
    <div style="display:flex;justify-content:space-between;padding:8px 4px;font-size:14px"><span class="muted">Movimenti totali</span><b>${totalEntries}</b></div>
    <div style="display:flex;justify-content:space-between;padding:8px 4px;font-size:14px"><span class="muted">Versione</span><b>Drivy 1.0</b></div>
  </div>
  <p class="center muted" style="font-size:12px;margin-top:18px">Drivy — monitora consumi e costi della tua auto 🚗</p>`;
}

/* ============================================================
   FORM: Rifornimento
   ============================================================ */
function nowLocalISO() {
  const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0,16);
}
function openFuelForm(existing) {
  const v = activeVehicle();
  const lastOdo = S.summary(activeEntries(), v).lastOdo;
  const e = existing || {};
  const dt = e.date ? e.date.slice(0,16) : nowLocalISO();
  openSheet(`
    <h2>${existing?'Modifica rifornimento':'Rifornimento'}</h2>
    <form id="form-fuel">
      <div class="field"><label>Data e ora</label><input class="input" type="datetime-local" id="f-date" value="${dt}"></div>
      <div class="field"><label>Contachilometri (km)</label><input class="input" inputmode="numeric" id="f-odo" placeholder="${numf(lastOdo)}" value="${e.odometer||''}">
        <div class="hint">Ultima lettura: ${km(lastOdo)}</div></div>
      <div class="row3">
        <div class="field"><label>Costo totale €</label><input class="input" inputmode="decimal" id="f-cost" value="${e.cost||''}"></div>
        <div class="field"><label>Litri</label><input class="input" inputmode="decimal" id="f-liters" value="${e.liters||''}"></div>
        <div class="field"><label>Prezzo / L</label><input class="input" inputmode="decimal" id="f-price" value="${e.pricePerLiter||''}" placeholder="auto"></div>
      </div>
      <div class="calc-hint" id="f-calc"></div>
      <div class="switch-row"><span class="sl">Pieno?</span><div class="tgl ${e.fullTank!==false?'on':''}" id="f-full"></div></div>
      <div class="field"><label>Distributore</label><input class="input" id="f-station" value="${e.station||''}" placeholder="es. Q8, Eni…"></div>
      <div class="field"><label>Note</label><input class="input" id="f-note" value="${e.note||''}"></div>
      <button class="btn filled full" type="submit" style="padding:15px;margin-top:6px">${icon('check')} Salva</button>
    </form>`, (sh) => {
    const price=$('#f-price',sh), cost=$('#f-cost',sh), liters=$('#f-liters',sh), full=$('#f-full',sh), calc=$('#f-calc',sh);
    // Flusso principale: Costo + Litri -> Prezzo/L (auto). Resta comunque bidirezionale.
    const upd = (src) => {
      const p=pNum(price.value), c=pNum(cost.value), l=pNum(liters.value);
      if (src==='cost') { if (l>0) price.value=(c/l).toFixed(3); else if (p>0) liters.value=(c/p).toFixed(2); }
      else if (src==='liters') { if (c>0) price.value=(l>0?(c/l).toFixed(3):''); else if (p>0) cost.value=(p*l).toFixed(2); }
      else if (src==='price') { if (l>0) cost.value=(p*l).toFixed(2); else if (c>0) liters.value=(p>0?(c/p).toFixed(2):''); }
      const pp=pNum(price.value), ll=pNum(liters.value), cc=pNum(cost.value);
      calc.textContent = (cc&&ll)?`${numf(ll,2)} L × ${eur(pp,3)} = ${eur(cc)}`:'';
    };
    price.oninput=()=>upd('price'); liters.oninput=()=>upd('liters'); cost.oninput=()=>upd('cost'); upd('cost');
    full.onclick=()=>full.classList.toggle('on');
    $('#form-fuel',sh).onsubmit = async (ev) => {
      ev.preventDefault();
      const odo = bigNum($('#f-odo',sh).value) || lastOdo;
      const rec = {
        vehicleId: v.id, type:'fuel',
        date: new Date($('#f-date',sh).value).toISOString(),
        odometer: odo, cost: pNum(cost.value),
        liters: pNum(liters.value), pricePerLiter: pNum(price.value),
        fullTank: full.classList.contains('on'),
        fuelType: v.fuelType||'Diesel',
        station: $('#f-station',sh).value.trim(),
        note: $('#f-note',sh).value.trim(),
      };
      if (existing) await Store.updateEntry(existing.id, rec); else await Store.addEntry(rec);
      closeSheet(); snack(existing?'Rifornimento aggiornato':'Rifornimento salvato');
    };
  });
}

/* ============================================================
   FORM: Ricarica (solo veicoli elettrici)
   ------------------------------------------------------------
   Volutamente separato da openFuelForm: il percorso termico resta intatto,
   nessuna condizione aggiunta al form che usi tutti i giorni.
   ============================================================ */
function openChargeForm(existing) {
  const v = activeVehicle();
  const lastOdo = S.summary(activeEntries(), v).lastOdo;
  const e = existing || {};
  const dt = e.date ? e.date.slice(0,16) : nowLocalISO();
  const curSrc = e.source || 'Casa';
  const tariffs = settings.evTariffs;
  const srcChips = S.CHARGE_SOURCES.map((s)=>{
    const t = S.tariffFor(tariffs, s);
    return `<button type="button" class="fchip ${s===curSrc?'on':''}" data-src="${s}" data-tariff="${t===null?'':t}">${s}${t!==null?` <span style="opacity:.65">${numf(t,3)}</span>`:''}</button>`;
  }).join('');
  openSheet(`
    <h2>${existing?'Modifica ricarica':'Ricarica'}</h2>
    <form id="form-charge">
      <div class="field"><label>Data e ora</label><input class="input" type="datetime-local" id="c-date" value="${dt}"></div>
      <div class="field"><label>Contachilometri (km)</label><input class="input" inputmode="numeric" id="c-odo" placeholder="${numf(lastOdo)}" value="${e.odometer||''}">
        <div class="hint">Ultima lettura: ${km(lastOdo)}</div></div>
      <div class="field"><label>Fonte</label><div class="chips" id="c-chips">${srcChips}</div>
        <input type="hidden" id="c-src" value="${curSrc}"></div>
      <div class="row3">
        <div class="field"><label>Costo totale €</label><input class="input" inputmode="decimal" id="c-cost" value="${e.cost??''}"></div>
        <div class="field"><label>kWh</label><input class="input" inputmode="decimal" id="c-kwh" value="${e.quantity||''}"></div>
        <div class="field"><label>Prezzo / kWh</label><input class="input" inputmode="decimal" id="c-price" value="${e.pricePerUnit??''}" placeholder="auto"></div>
      </div>
      <div class="calc-hint" id="c-calc"></div>
      <div class="row2">
        <div class="field"><label>Batteria da %</label><input class="input" inputmode="numeric" id="c-socfrom" value="${Number.isFinite(e.socFrom)?e.socFrom:''}" placeholder="opzionale"></div>
        <div class="field"><label>Batteria a %</label><input class="input" inputmode="numeric" id="c-socto" value="${Number.isFinite(e.socTo)?e.socTo:''}" placeholder="opzionale"></div>
      </div>
      <div class="switch-row"><span class="sl">Ricarica completa?</span><div class="tgl ${e.fullTank?'on':''}" id="c-full"></div></div>
      <div class="field" id="c-station-field"><label>Operatore</label><input class="input" id="c-station" value="${e.station||''}" placeholder="opzionale, es. Enel X, Ionity…"></div>
      <div class="field"><label>Note</label><input class="input" id="c-note" value="${e.note||''}"></div>
      <button class="btn filled full" type="submit" style="padding:15px;margin-top:6px">${icon('check')} Salva</button>
    </form>`, (sh) => {
    const price=$('#c-price',sh), cost=$('#c-cost',sh), kwh=$('#c-kwh',sh), full=$('#c-full',sh), calc=$('#c-calc',sh);
    const field = { cost, kwh, price };
    const isHome = () => S.HOME_SOURCES.includes($('#c-src',sh).value);
    // Con l'efficienza impostata sul veicolo i kWh a casa sono quelli letti
    // dall'auto: il costo si calcola su quelli prelevati dalla presa. Una ricarica
    // già salvata mantiene l'efficienza con cui è nata.
    const eff = existing ? (e.drawnKwh>0 ? e.quantity/e.drawnKwh : 1) : (v.chargeEfficiency||1);
    const effNow = () => (isHome() ? eff : 1);
    // `given` = i due campi decisi dall'utente (o dalla tariffa), dal meno al più
    // recente. Si calcola solo il terzo: un valore scritto a mano non viene mai
    // riscritto mentre si digita negli altri campi.
    const savedTariff = existing ? S.tariffFor(tariffs, curSrc) : null;
    let given = !existing ? [] : (savedTariff!==null ? ['price','kwh'] : ['kwh','cost']);
    const showCalc = () => {
      const p=pNum(price.value), k=pNum(kwh.value), c=pNum(cost.value), ef=effNow();
      // 4 decimali se la tariffa li ha davvero (0,2175), altrimenti 3:
      // così il conto mostrato torna con il costo calcolato.
      const dp = Math.round(p*1000)/1000 === p ? 3 : 4;
      calc.textContent = k?`${numf(k,2)} kWh${ef<1?` ÷ ${numf(ef*100)}%`:''} × ${eur(p,dp)} = ${eur(c)}`:'';
    };
    const compute = () => {
      if (given.length===2) {
        const p=pNum(price.value), c=pNum(cost.value), k=pNum(kwh.value), ef=effNow();
        if (!given.includes('cost')) cost.value = (p*k/ef).toFixed(2);
        else if (!given.includes('price')) price.value = k>0 ? (c*ef/k).toFixed(3) : '';
        else kwh.value = p>0 ? (c*ef/p).toFixed(2) : '';
      }
      showCalc();
    };
    const typed = (name) => {
      const before = given;
      given = given.filter((x)=>x!==name);
      if (field[name].value.trim()!=='') given = [...given, name].slice(-2);
      else if (before.includes(name)) {
        // campo svuotato: anche il valore che ne derivava non vale più
        Object.keys(field).forEach((n)=>{ if (!before.includes(n)) field[n].value=''; });
      }
      // prezzo 0 (fonte gratuita) ma costo scritto a mano: vale il costo
      if (name==='cost' && given.includes('price') && pNum(price.value)===0) { given=['cost']; price.value=''; }
      compute();
    };
    const syncStation = () => { $('#c-station-field',sh).style.display = isHome() ? 'none' : ''; };
    // Selezionando una fonte con tariffa salvata, il prezzo si compila da solo
    // e il costo si ricalcola: resta comunque tutto modificabile a mano.
    const applySource = (btn) => {
      sh.querySelectorAll('#c-chips .fchip').forEach((x)=>x.classList.remove('on'));
      btn.classList.add('on');
      $('#c-src',sh).value = btn.dataset.src;
      syncStation();
      const t = btn.dataset.tariff;
      if (t !== '') {
        // niente toFixed: la tariffa va usata intera (0,2175 non 0,218)
        price.value = String(pNum(t));
        given = given.includes('kwh') ? ['price','kwh'] : (given.includes('cost') && pNum(t)>0 ? ['price','cost'] : ['price']);
        if (!given.includes('cost')) cost.value = '';
      } else {
        // fonte senza tariffa: valgono solo i valori scritti a mano
        given = given.filter((x)=>x!=='price');
        Object.keys(field).forEach((n)=>{ if (!given.includes(n)) field[n].value=''; });
      }
      compute();
    };
    $('#c-chips',sh).addEventListener('click',(ev)=>{
      const b=ev.target.closest('[data-src]'); if(!b)return;
      applySource(b);
    });
    price.oninput=()=>typed('price'); kwh.oninput=()=>typed('kwh'); cost.oninput=()=>typed('cost');
    syncStation();
    // All'apertura di una nuova ricarica applica subito la tariffa della fonte.
    // In modifica non si ricalcola nulla: i valori salvati restano com'erano.
    if (!existing) { const b = sh.querySelector('#c-chips .fchip.on'); if (b) applySource(b); }
    else showCalc();
    full.onclick=()=>full.classList.toggle('on');
    $('#form-charge',sh).onsubmit = async (ev) => {
      ev.preventDefault();
      const odo = bigNum($('#c-odo',sh).value) || lastOdo;
      const sf = $('#c-socfrom',sh).value.trim(), st = $('#c-socto',sh).value.trim();
      const rec = {
        vehicleId: v.id, type:'fuel',
        energyType:'electric', unit:'kWh',
        date: new Date($('#c-date',sh).value).toISOString(),
        odometer: odo, cost: pNum(cost.value),
        quantity: pNum(kwh.value),
        // Il prezzo viene COPIATO nel movimento, non referenziato: aggiornare
        // la tariffa in futuro non deve riscrivere lo storico.
        pricePerUnit: pNum(price.value),
        fullTank: full.classList.contains('on'),
        source: $('#c-src',sh).value,
        drawnKwh: effNow()<1 ? S.round(pNum(kwh.value)/effNow(),3) : null,
        station: isHome() ? '' : $('#c-station',sh).value.trim(),
        socFrom: sf===''?null:pNum(sf),
        socTo: st===''?null:pNum(st),
        note: $('#c-note',sh).value.trim(),
      };
      if (existing) await Store.updateEntry(existing.id, rec); else await Store.addEntry(rec);
      closeSheet(); snack(existing?'Ricarica aggiornata':'Ricarica salvata');
    };
  });
}

/* ============================================================
   FORM: Manutenzione
   ============================================================ */
function openMaintForm(existing) {
  const v = activeVehicle();
  const lastOdo = S.summary(activeEntries(), v).lastOdo;
  const e = existing || {};
  const dt = e.date ? e.date.slice(0,16) : nowLocalISO();
  const cur = e.subtype || 'Tagliando';
  const chips = S.maintSubtypes(v).map((s)=>`<button type="button" class="fchip ${s===cur?'on':''}" data-sub="${s}">${s}</button>`).join('');
  openSheet(`
    <h2>${existing?'Modifica manutenzione':'Manutenzione'}</h2>
    <form id="form-maint">
      <div class="field"><label>Tipo di intervento</label><div class="chips" id="m-chips">${chips}</div>
        <input type="hidden" id="m-sub" value="${cur}"></div>
      <div class="row2">
        <div class="field"><label>Costo totale €</label><input class="input" inputmode="decimal" id="m-cost" value="${e.cost||''}"></div>
        <div class="field"><label>Contachilometri</label><input class="input" inputmode="numeric" id="m-odo" placeholder="${numf(lastOdo)}" value="${e.odometer||''}"></div>
      </div>
      <div class="field"><label>Data e ora</label><input class="input" type="datetime-local" id="m-date" value="${dt}"></div>
      <div class="field"><label>Note</label><input class="input" id="m-note" value="${e.note||''}" placeholder="es. dettagli intervento"></div>
      <button class="btn filled full" type="submit" style="padding:15px;margin-top:6px">${icon('check')} Salva</button>
    </form>`, (sh) => {
    $('#m-chips',sh).addEventListener('click',(ev)=>{
      const b=ev.target.closest('[data-sub]'); if(!b)return;
      sh.querySelectorAll('#m-chips .fchip').forEach((x)=>x.classList.remove('on'));
      b.classList.add('on'); $('#m-sub',sh).value=b.dataset.sub;
    });
    $('#form-maint',sh).onsubmit = async (ev) => {
      ev.preventDefault();
      const rec = {
        vehicleId: v.id, type:'maintenance',
        date: new Date($('#m-date',sh).value).toISOString(),
        odometer: bigNum($('#m-odo',sh).value)||lastOdo,
        cost: bigNum($('#m-cost',sh).value),
        subtype: $('#m-sub',sh).value,
        note: $('#m-note',sh).value.trim(),
      };
      if (existing) await Store.updateEntry(existing.id, rec); else await Store.addEntry(rec);
      closeSheet(); snack(existing?'Manutenzione aggiornata':'Manutenzione salvata');
    };
  });
}

/* ============================================================
   FORM: Veicolo
   ============================================================ */
const FUELS = ['Diesel','Benzina','GPL','Metano','Ibrida','Elettrica'];
function openVehicleForm(existing) {
  const e = existing || {};
  const wasEV = S.isEV(e);
  // Guardia: se il veicolo ha già movimenti registrati non si può passare da
  // termico a elettrico (e viceversa). I litri verrebbero letti come kWh e
  // consumi e costi diventerebbero senza senso.
  const nEntries = existing ? Store.entriesFor(existing.id).length : 0;
  const locked = nEntries > 0;
  const fuelOpts = locked ? FUELS.filter((f)=>(f==='Elettrica')===wasEV) : FUELS;
  openSheet(`
    <h2>${existing?'Modifica veicolo':'Nuovo veicolo'}</h2>
    <form id="form-veh">
      <div class="field" style="text-align:center">
        <div id="v-photo-wrap" style="position:relative;width:100%;height:150px;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,#3a4a5a,#1f2937);cursor:pointer" data-act="pick-photo">
          ${e.photo?`<img src="${e.photo}" id="v-photo-img" style="width:100%;height:100%;object-fit:cover">`:`<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#fff;opacity:.85;gap:8px;font-weight:600">${icon('cam')} Aggiungi foto</div>`}
        </div>
        <input type="file" accept="image/*" id="v-file" hidden>
        <input type="hidden" id="v-photo" value="${e.photo||''}">
      </div>
      <div class="field"><label>Nome</label><input class="input" id="v-name" value="${e.name||''}" placeholder="es. Mercedes Classe A"></div>
      <div class="row2">
        <div class="field"><label>Modello</label><input class="input" id="v-model" value="${e.model||''}" placeholder="es. A180d W177"></div>
        <div class="field"><label>Targa</label><input class="input" id="v-plate" value="${e.plate||''}"></div>
      </div>
      <div class="row2">
        <div class="field"><label>Alimentazione</label><select class="select" id="v-fuel">${fuelOpts.map((f)=>`<option ${e.fuelType===f?'selected':''}>${f}</option>`).join('')}</select>
          ${locked?`<div class="hint">Non modificabile: ${nEntries} movimenti registrati</div>`:''}</div>
        <div class="field" id="v-tank-field" style="${wasEV?'display:none':''}"><label>Serbatoio (L)</label><input class="input" inputmode="numeric" id="v-tank" value="${e.tankCapacity||''}"></div>
        <div class="field" id="v-batt-field" style="${wasEV?'':'display:none'}"><label>Batteria (kWh)</label><input class="input" inputmode="decimal" id="v-batt" value="${e.batteryCapacity||''}" placeholder="netta"></div>
      </div>
      <div class="field" id="v-eff-field" style="${wasEV?'':'display:none'}"><label>Efficienza di ricarica %</label>
        <input class="input" inputmode="numeric" id="v-eff" value="${e.chargeEfficiency?Math.round(e.chargeEfficiency*100):''}" placeholder="opzionale, es. 90">
        <div class="hint">Compilalo solo se registri i kWh letti dall'auto invece di quelli del wallbox: i kWh prelevati dalla presa sono ~10% in più.</div></div>
      <div class="row2">
        <div class="field"><label>Data acquisto</label><input class="input" type="date" id="v-pdate" value="${(e.purchaseDate||'').slice(0,10)}"></div>
        <div class="field"><label>Prezzo acquisto €</label><input class="input" inputmode="decimal" id="v-pprice" value="${e.purchasePrice||''}"></div>
      </div>
      <div class="field"><label>Km iniziali</label><input class="input" inputmode="numeric" id="v-odo" value="${e.initialOdometer??''}" placeholder="es. 10">
        <div class="hint">Km dell'auto all'acquisto. Se lo lasci vuoto si parte dal primo movimento.</div></div>
      <div class="switch-row" style="margin-top:2px">
        <div style="flex:1;min-width:0;padding-right:12px"><div class="sl">Veicolo attivo</div>
          <div class="muted" style="font-size:12px;font-weight:500;line-height:1.3">Se disattivato resta nel Garage ma esce da Storico e Report</div></div>
        <label class="toggle"><input type="checkbox" id="v-active" ${e.active!==false?'checked':''}><span class="track"></span></label>
      </div>
      <button class="btn filled full" type="submit" style="padding:15px;margin-top:6px">${icon('check')} Salva</button>
      ${existing?`<button type="button" class="btn text full" data-act="del-vehicle" data-id="${existing.id}" style="color:var(--error);margin-top:8px">${icon('del')} Elimina veicolo</button>`:''}
    </form>`, (sh) => {
    const file=$('#v-file',sh), photo=$('#v-photo',sh), wrap=$('#v-photo-wrap',sh);
    wrap.onclick=()=>file.click();
    file.onchange=()=>{
      const f=file.files[0]; if(!f)return;
      downscaleImage(f, 1280, 0.82).then((durl)=>{ photo.value=durl; wrap.innerHTML=`<img src="${durl}" style="width:100%;height:100%;object-fit:cover">`; });
    };
    // Alimentazione elettrica: mostra batteria/efficienza al posto del serbatoio
    const fuelSel = $('#v-fuel',sh);
    const syncFuelFields = () => {
      const ev2 = fuelSel.value === 'Elettrica';
      $('#v-tank-field',sh).style.display = ev2 ? 'none' : '';
      $('#v-batt-field',sh).style.display = ev2 ? '' : 'none';
      $('#v-eff-field',sh).style.display = ev2 ? '' : 'none';
    };
    fuelSel.onchange = syncFuelFields; syncFuelFields();
    $('#form-veh',sh).onsubmit = async (ev) => {
      ev.preventDefault();
      const isEv = $('#v-fuel',sh).value === 'Elettrica';
      const effPct = pNum($('#v-eff',sh).value);
      const rec = {
        name: $('#v-name',sh).value.trim()||'Auto',
        model: $('#v-model',sh).value.trim(),
        plate: $('#v-plate',sh).value.trim().toUpperCase(),
        fuelType: $('#v-fuel',sh).value,
        batteryCapacity: isEv ? (pNum($('#v-batt',sh).value)||null) : null,
        chargeEfficiency: isEv && effPct>0 && effPct<=100 ? effPct/100 : null,
        tankCapacity: isEv ? null : (pNum($('#v-tank',sh).value)||null),
        purchaseDate: $('#v-pdate',sh).value||null,
        purchasePrice: bigNum($('#v-pprice',sh).value)||null,
        initialOdometer: $('#v-odo',sh).value.trim()===''?null:bigNum($('#v-odo',sh).value),
        photo: photo.value||null,
        active: $('#v-active',sh).checked,
      };
      if (existing) { await Store.updateVehicle(existing.id, rec); snack('Veicolo aggiornato'); }
      else { await Store.addVehicle(rec); const vs=Store.vehicles(); settings=saveSettings({activeVehicleId:vs[vs.length-1].id}); snack('Veicolo aggiunto'); }
      closeSheet();
    };
  });
}
function downscaleImage(file, maxW, q) {
  return new Promise((res) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width*scale); c.height = Math.round(img.height*scale);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', q));
    };
    img.src = url;
  });
}

/* ============================================================
   Picker veicolo / Add menu
   ============================================================ */
function openVehiclePicker() {
  const vs = Store.vehicles();
  openSheet(`<h2>Cambia veicolo</h2>${vs.map((v)=>`
    <div class="menu-item" data-act="select-vehicle" data-id="${v.id}">
      <div class="mi" style="background:var(--surface-container-high);color:var(--primary)">${icon('car')}</div>
      <div style="flex:1"><div class="mt">${v.name} ${v.id===settings.activeVehicleId?'<span class="badge-soft" style="margin-left:6px">attiva</span>':''}</div><div class="ms">${v.model||''}</div></div>
      ${icon('chev')}</div>`).join('')}
    <button class="btn tonal full" data-act="add-vehicle" style="margin-top:10px">${icon('add')} Aggiungi veicolo</button>`);
}
function openAddMenu() {
  const lb = L(activeVehicle());
  openSheet(`<h2>Aggiungi movimento</h2>
    <div class="menu-item" data-act="add-fuel"><div class="mi ic-fuel">${icon(lb.icon)}</div>
      <div style="flex:1"><div class="mt">${lb.entry}</div><div class="ms">${lb.addSub}</div></div>${icon('chev')}</div>
    <div class="menu-item" data-act="add-maint"><div class="mi ic-maint">${icon('build')}</div>
      <div style="flex:1"><div class="mt">Manutenzione</div><div class="ms">Tagliando, gomme, bollo, assicurazione…</div></div>${icon('chev')}</div>`);
}

/* ============================================================
   Export / Import
   ============================================================ */
function exportJSON() {
  const data = { vehicles: Store.vehicles(), entries: Store.entries(), exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data,null,2)], { type:'application/json' });
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download = `drivy-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
  snack('Backup esportato');
}
function importCsv() {
  const input = document.createElement('input'); input.type='file'; input.accept='.csv,text/csv';
  input.onchange = async () => {
    const f = input.files[0]; if(!f) return;
    const text = await f.text();
    const { parseDrivvo } = await import('./seed.js');
    const v = activeVehicle();
    const recs = parseDrivvo(text, v.id);
    const ok = await confirmSheet('Importa CSV', `Trovati ${recs.length} movimenti. Aggiungerli a "${v.name}"?`, false);
    if (!ok) return;
    for (const r of recs) { const { id, ...rest } = r; await Store.addEntry(rest); }
    snack(`${recs.length} movimenti importati`);
  };
  input.click();
}

/* ============================================================
   Eventi globali
   ============================================================ */
document.addEventListener('click', async (ev) => {
  const navBtn = ev.target.closest('[data-nav]');
  if (navBtn) { route = navBtn.dataset.nav; expandedId=null; render(); window.scrollTo(0,0); return; }

  const tabBtn = ev.target.closest('[data-tab]');
  if (tabBtn) { reportTab = tabBtn.dataset.tab; render(); return; }

  const setBtn = ev.target.closest('[data-set]');
  if (setBtn) {
    const k = setBtn.dataset.set, val = setBtn.dataset.val;
    if (k==='unit') settings = saveSettings({ consumptionUnit: val });
    if (k==='evunit') settings = saveSettings({ evUnit: val });
    if (k==='theme') { settings = saveSettings({ theme: val }); applyTheme(); }
    render(); return;
  }

  const entryRow = ev.target.closest('[data-entry]');
  if (entryRow && !ev.target.closest('.entry-actions')) {
    const id = entryRow.dataset.entry; expandedId = expandedId===id ? null : id; render(); return;
  }

  const actEl = ev.target.closest('[data-act]');
  if (!actEl) return;
  const act = actEl.dataset.act; const id = actEl.dataset.id;

  if (act==='add') return openAddMenu();
  if (act==='add-fuel') { closeSheet(); return S.isEV(activeVehicle()) ? openChargeForm() : openFuelForm(); }
  if (act==='add-maint') { closeSheet(); return openMaintForm(); }
  if (act==='add-vehicle') { closeSheet(); return openVehicleForm(); }
  if (act==='switch-vehicle') return openVehiclePicker();
  if (act==='toggle-theme') {
    const order=['system','light','dark']; const ni=(order.indexOf(settings.theme)+1)%3;
    settings = saveSettings({ theme: order[ni] }); applyTheme(); render(); snack('Tema: '+order[ni]); return;
  }
  if (act==='select-vehicle') { settings=saveSettings({activeVehicleId:id}); closeSheet(); route='home'; render(); return; }
  if (act==='view-vehicle') return openVehicleHistory(id);
  if (act==='edit-vehicle') { const v=Store.vehicles().find((x)=>x.id===(id||settings.activeVehicleId)); closeSheet(true); return openVehicleForm(v); }
  if (act==='del-vehicle') {
    const ok = await confirmSheet('Eliminare veicolo?', 'Verranno eliminati anche tutti i suoi movimenti. Operazione irreversibile.');
    if (ok) { await Store.deleteVehicle(id); settings=saveSettings({activeVehicleId:null}); closeSheet(); render(); snack('Veicolo eliminato'); }
    return;
  }
  if (act==='edit-entry') {
    const e=Store.entries().find((x)=>x.id===id); if(!e)return;
    if (e.type!=='fuel') return openMaintForm(e);
    return S.isCharge(e) ? openChargeForm(e) : openFuelForm(e);
  }
  if (act==='del-entry') {
    const ok = await confirmSheet('Eliminare movimento?', 'Questa azione non può essere annullata.');
    if (ok) { await Store.deleteEntry(id); expandedId=null; snack('Movimento eliminato'); }
    return;
  }
  if (act==='odo-expand') return openOdoFull();
  if (act==='odo-close') return closeOdoFull && closeOdoFull();
  if (act==='maint-detail') return openMaintDetail(actEl.dataset.sub);
  if (act==='goto-report') {
    // Dai riquadri della home: apre il Report sulla scheda/periodo giusti
    // e porta in vista (con un breve evidenziamento) il grafico collegato.
    reportTab = actEl.dataset.rtab || 'generale';
    reportPeriod = actEl.dataset.rperiod || 'all';
    route = 'report'; expandedId = null; render(); window.scrollTo(0,0);
    const fid = actEl.dataset.focus;
    if (fid) setTimeout(() => {
      const el = document.getElementById(fid); if (!el) return;
      el.scrollIntoView({ behavior:'smooth', block:'center' });
      el.classList.remove('focus-flash'); void el.offsetWidth; el.classList.add('focus-flash');
    }, 120);
    return;
  }
  if (act==='range-this-month') { const n=new Date(); reportFrom=isoDate(new Date(n.getFullYear(),n.getMonth(),1)); reportTo=isoDate(new Date(n.getFullYear(),n.getMonth()+1,0)); render(); return; }
  if (act==='range-last-month') { const n=new Date(); reportFrom=isoDate(new Date(n.getFullYear(),n.getMonth()-1,1)); reportTo=isoDate(new Date(n.getFullYear(),n.getMonth(),0)); render(); return; }
  if (act==='export-json') return exportJSON();
  if (act==='import-csv') return importCsv();
  if (act==='pick-photo') { /* gestito nel form */ }
});

document.addEventListener('change', (ev) => {
  // Tariffe di ricarica: campo vuoto = nessuna tariffa salvata (chiede il costo)
  const tin = ev.target.closest('[data-tariff]');
  if (tin) {
    const src = tin.dataset.tariff;
    const raw = tin.value.trim();
    const next = { ...S.DEFAULT_TARIFFS, ...(settings.evTariffs||{}) };
    // null esplicito, non delete: altrimenti tornerebbe a galla il default
    next[src] = raw === '' ? null : pNum(raw);
    settings = saveSettings({ evTariffs: next });
    snack(raw===''?`${src}: costo chiesto ogni volta`:`${src}: ${eur(pNum(raw),3)}/kWh`);
    return;
  }
  const sel = ev.target.closest('#period-select');
  if (sel) {
    reportPeriod = sel.value;
    if (reportPeriod === 'custom' && (!reportFrom || !reportTo)) { const r = defaultRange(); reportFrom = r.from; reportTo = r.to; }
    render(); return;
  }
  const fromI = ev.target.closest('#range-from'); if (fromI) { reportFrom = fromI.value; render(); return; }
  const toI = ev.target.closest('#range-to'); if (toI) { reportTo = toI.value; render(); return; }
});

/* ============================================================
   Avvio
   ============================================================ */
let firstRender = false;
subscribe(() => { settings = getSettings(); render(); firstRender = true; });
initStore().then(() => { if (!firstRender) render(); });
