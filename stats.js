// stats.js — Calcoli di Drivy: consumi reali, totali, aggregazioni.
// Funzioni pure: ricevono gli array di dati e restituiscono numeri/serie.

export const round = (n, d = 2) => {
  const f = Math.pow(10, d);
  return Math.round((n + Number.EPSILON) * f) / f;
};

export const kmlToL100 = (kml) => (kml > 0 ? 100 / kml : 0);
export const l100ToKml = (l) => (l > 0 ? 100 / l : 0);

const byDateDesc = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
const byOdoAsc = (a, b) => (a.odometer - b.odometer) || (a.date < b.date ? -1 : 1);

// ---- Elettrico: helper condivisi ----
// L'app funziona in modalità elettrica SOLO se il veicolo selezionato è
// `fuelType === 'Elettrica'`. Ogni ramo EV parte da qui.
export const isEV = (v) => (v && v.fuelType) === 'Elettrica';

// Accessor unico sulla quantità di energia di un movimento.
// I movimenti termici storici usano `liters`, quelli elettrici nascono con
// `quantity` + `unit:'kWh'`: così nessuna migrazione dei dati esistenti.
export const qty = (e) => (e ? (e.quantity ?? e.liters ?? 0) : 0);
export const unitPrice = (e) => (e ? (e.pricePerUnit ?? e.pricePerLiter ?? 0) : 0);
// kWh prelevati dalla presa. Coincidono con `quantity`, tranne quando l'utente
// registra i kWh letti dall'auto: in quel caso `drawnKwh` contiene l'energia
// pagata (kWh auto / efficienza) e serve per i prezzi, non per i consumi.
export const paidQty = (e) => (e && e.drawnKwh > 0 ? e.drawnKwh : qty(e));
export const entryUnit = (e) => (e && e.unit) || 'L';
export const isCharge = (e) => entryUnit(e) === 'kWh';

// Fonti di ricarica. Quelle con tariffa predefinita compilano il costo da sole.
export const CHARGE_SOURCES = ['Casa', 'Fotovoltaico', 'AC pubblica', 'DC fast', 'HPC', 'Gratis', 'Altro'];
// Fonti di casa: niente operatore, e vale l'efficienza di ricarica del veicolo.
export const HOME_SOURCES = ['Casa', 'Fotovoltaico'];
// Casa: costo marginale reale del kWh (quota consumi + accisa, IVA 10%),
// ricavato dalla bolletta Dolomiti Energia — offerta monoraria a prezzo fisso.
// Le quote fisse sono escluse di proposito: si pagano comunque.
export const DEFAULT_TARIFFS = { 'Casa': 0.2175, 'Fotovoltaico': 0, 'Gratis': 0 };
export const tariffFor = (tariffs, source) => {
  const t = { ...DEFAULT_TARIFFS, ...(tariffs || {}) };
  const val = t[source];
  return Number.isFinite(val) ? val : null;
};

export function splitEntries(entries) {
  const fuel = entries.filter((e) => e.type === 'fuel');
  const maint = entries.filter((e) => e.type === 'maintenance');
  return { fuel, maint };
}

// ---- Consumo reale, metodo "pieno-a-pieno" ----
// Tra due rifornimenti "pieno" la distanza percorsa viene divisa per i litri
// erogati nell'intervallo (somma di tutti i rifornimenti dopo il primo pieno,
// fino al pieno di chiusura incluso).
// I veicoli elettrici (`ev:true`) hanno un metodo proprio: consumptionSeriesEV.
export function consumptionSeries(fuelEntries, opts = {}) {
  if (opts.ev) return consumptionSeriesEV(fuelEntries, opts);
  const [lo, hi] = [5, 40];
  const fuel = [...fuelEntries].filter((e) => e.odometer > 0).sort(byOdoAsc);
  const series = [];
  let openIdx = -1; // indice dell'ultimo pieno
  let litersAcc = 0;
  for (let i = 0; i < fuel.length; i++) {
    const f = fuel[i];
    const closes = !!f.fullTank;
    if (openIdx === -1) {
      if (closes) openIdx = i;
      continue;
    }
    litersAcc += qty(f); // l'energia di questo movimento appartiene all'intervallo aperto
    if (closes) {
      const dist = fuel[i].odometer - fuel[openIdx].odometer;
      if (dist > 0 && litersAcc > 0) {
        const kml = dist / litersAcc;
        // filtro anti-anomalie evidenti (dati Drivvo con refusi)
        if (kml >= lo && kml <= hi) {
          series.push({
            date: f.date,
            odometer: f.odometer,
            distance: dist,
            liters: round(litersAcc, 2),
            kml: round(kml, 2),
            l100: round(kmlToL100(kml), 2),
          });
        }
      }
      openIdx = i;
      litersAcc = 0;
    }
  }
  return series; // ordinata per odometro crescente
}

// Andamento del consumo di un elettrico. Dividere i kWh di una ricarica per i km
// dalla precedente misura quanto si è caricato, non quanto si è consumato. Se le
// % batteria agli estremi e la capacità sono note si toglie l'energia rimasta a
// bordo; altrimenti si allunga l'intervallo, così la differenza pesa poco.
// Le ricariche senza km percorsi si sommano all'intervallo, non si perdono.
const EV_MIN_KM_SOC = 50;
const EV_MIN_KM_NO_SOC = 500;
function consumptionSeriesEV(entries, opts) {
  const list = [...entries].filter((e) => e.odometer > 0).sort(byOdoAsc);
  const cap = opts.batteryCapacity || 0;
  const measured = chargeEfficiency(list, cap);
  const wallEff = measured && measured.eff > 0.6 && measured.eff <= 1 ? measured.eff : 0.9;
  const series = [];
  let open = list[0], acc = 0;
  for (let i = 1; i < list.length; i++) {
    const f = list[i];
    acc += qty(f);
    const dist = f.odometer - open.odometer;
    const hasSoc = cap > 0 && Number.isFinite(open.socTo) && Number.isFinite(f.socTo);
    if (dist < (hasSoc ? EV_MIN_KM_SOC : EV_MIN_KM_NO_SOC)) continue;
    // i kWh letti dall'auto sono già al netto delle perdite di ricarica
    const eff = f.drawnKwh > 0 ? 1 : wallEff;
    const used = hasSoc ? acc - ((f.socTo - open.socTo) / 100) * cap / eff : acc;
    const kml = used > 0 ? dist / used : 0;
    if (kml >= 1.5 && kml <= 15) {
      series.push({
        date: f.date, odometer: f.odometer, distance: dist,
        liters: round(used, 2), kml: round(kml, 2), l100: round(kmlToL100(kml), 2),
      });
    }
    open = f; acc = 0;
  }
  return series;
}

// Consumo delle ultime n ricariche (n intervalli = n+1 movimenti).
export function recentConsumptionEV(entries, n, opts = {}) {
  const list = [...entries].filter((e) => e.odometer > 0).sort(byOdoAsc);
  return lifetimeConsumptionEV(list.slice(-(n + 1)), opts);
}

// Consumo reale "vero" = distanza totale tra il primo e l'ultimo pieno divisa
// per i litri erogati nell'intervallo (metodo totale-su-totale, lo stesso di
// Drivvo "Media generale"). NON usa la serie filtrata: il rapporto distanza/litri
// è robusto perché eventuali doppi pieni o parziali si compensano da soli
// (la loro distanza e i loro litri rientrano comunque nel totale). I dati storici
// con pieni mancanti sono stati ricostruiti, quindi qui non serve alcun filtro.
export function lifetimeConsumption(fuelEntries, opts = {}) {
  if (opts.ev) return lifetimeConsumptionEV(fuelEntries, opts);
  const fuel = [...fuelEntries].filter((e) => e.odometer > 0).sort(byOdoAsc);
  let lastFullOdo = null, dist = 0, liters = 0, acc = 0, n = 0;
  for (const f of fuel) {
    if (lastFullOdo === null) {
      if (f.fullTank) lastFullOdo = f.odometer; // primo pieno = inizio intervallo
      continue;
    }
    acc += qty(f); // i litri di ogni rifornimento appartengono all'intervallo aperto
    if (f.fullTank && f.odometer > lastFullOdo) {
      dist += f.odometer - lastFullOdo;
      liters += acc;
      n++;
      lastFullOdo = f.odometer;
      acc = 0;
    }
  }
  if (liters <= 0) return { kml: 0, l100: 0, n: 0, dist: 0, liters: 0 };
  const kml = dist / liters;
  return { kml: round(kml, 2), l100: round(kmlToL100(kml), 2), n, dist, liters: round(liters, 1) };
}

// Consumo reale di un veicolo elettrico. Non serve alcuna "ricarica completa":
// si divide la distanza tra la PRIMA e l'ULTIMA ricarica per l'energia erogata
// in mezzo (tutte le ricariche successiva alla prima). Il metodo assume che il
// livello batteria alla prima e all'ultima ricarica sia simile; se sono note le
// percentuali e la capacità della batteria, la differenza viene corretta.
// I kWh sono quelli erogati dalla presa, cioè quelli che si pagano.
export function lifetimeConsumptionEV(entries, opts = {}) {
  const list = [...entries].filter((e) => e.odometer > 0).sort(byOdoAsc);
  if (list.length < 2) return { kml: 0, l100: 0, n: 0, dist: 0, liters: 0 };
  const first = list[0], last = list[list.length - 1];
  const dist = last.odometer - first.odometer;
  let energy = 0;
  for (let i = 1; i < list.length; i++) energy += qty(list[i]);
  if (dist <= 0 || energy <= 0) return { kml: 0, l100: 0, n: 0, dist: 0, liters: 0 };

  // Correzione per il diverso stato di carica agli estremi dell'intervallo:
  // se all'ultima ricarica la batteria è più piena che alla prima, una parte
  // dell'energia è ancora a bordo e non è stata usata per muovere l'auto.
  const cap = opts.batteryCapacity || 0;
  let corrected = energy;
  if (cap > 0 && Number.isFinite(first.socTo) && Number.isFinite(last.socTo)) {
    const delta = ((last.socTo - first.socTo) / 100) * cap;
    if (Math.abs(delta) < energy * 0.5) corrected = energy - delta;
  }
  const kml = dist / corrected;
  return {
    kml: round(kml, 2), l100: round(kmlToL100(kml), 2),
    n: list.length - 1, dist, liters: round(energy, 1),
  };
}

export function avgOfLast(series, n) {
  const last = series.slice(-n);
  if (!last.length) return { kml: 0, l100: 0 };
  const dist = last.reduce((a, x) => a + x.distance, 0);
  const liters = last.reduce((a, x) => a + x.liters, 0);
  const kml = liters > 0 ? dist / liters : 0;
  return { kml: round(kml, 2), l100: round(kmlToL100(kml), 2) };
}

// ---- Totali / KPI ----
export function summary(entries, vehicle) {
  const { fuel, maint } = splitEntries(entries);
  const all = [...entries].sort(byDateDesc);
  const fuelCost = fuel.reduce((a, e) => a + (e.cost || 0), 0);
  const maintCost = maint.reduce((a, e) => a + (e.cost || 0), 0);
  const total = fuelCost + maintCost;

  const odos = entries.map((e) => e.odometer).filter((x) => x > 0);
  const minOdo = vehicle?.initialOdometer ?? (odos.length ? Math.min(...odos) : 0);
  const maxOdo = odos.length ? Math.max(...odos) : minOdo;
  const distance = Math.max(0, maxOdo - minOdo);

  const dates = entries.map((e) => +new Date(e.date)).filter((x) => x);
  const first = dates.length ? Math.min(...dates) : Date.now();
  const last = dates.length ? Math.max(...dates) : Date.now();
  const days = Math.max(1, Math.round((last - first) / 86400000));

  const litersTotal = fuel.reduce((a, e) => a + qty(e), 0);

  return {
    total, fuelCost, maintCost,
    distance, minOdo, maxOdo,
    days, firstDate: first, lastDate: last,
    costPerKm: distance > 0 ? total / distance : 0,
    costPerDay: total / days,
    costPerMonth: (total / days) * 30.44,
    fuelPerKm: distance > 0 ? fuelCost / distance : 0,
    litersTotal,
    nFuel: fuel.length, nMaint: maint.length, nTotal: entries.length,
    lastOdo: maxOdo,
  };
}

// ---- Aggregazione mensile per il grafico a barre ----
export function monthly(entries) {
  const map = new Map();
  for (const e of entries) {
    const d = new Date(e.date);
    if (isNaN(d)) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!map.has(key)) map.set(key, { month: key, fuel: 0, maintenance: 0, total: 0 });
    const row = map.get(key);
    const c = e.cost || 0;
    if (e.type === 'fuel') row.fuel += c; else row.maintenance += c;
    row.total += c;
  }
  return [...map.values()].sort((a, b) => (a.month < b.month ? -1 : 1));
}

// ---- Andamento prezzo carburante ----
export function priceSeries(fuelEntries) {
  return [...fuelEntries]
    .filter((e) => unitPrice(e) > 0)
    .sort(byDateDesc).reverse()
    .map((e) => ({ date: e.date, price: unitPrice(e) }));
}

// ---- Andamento contachilometri ----
export function odometerSeries(entries) {
  return [...entries]
    .filter((e) => e.odometer > 0)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((e) => ({ date: e.date, odometer: e.odometer }));
}

// ---- Ripartizione manutenzione per sotto-tipo ----
export function maintenanceBreakdown(maintEntries) {
  const map = new Map();
  for (const e of maintEntries) {
    const k = e.subtype || 'Altro';
    map.set(k, (map.get(k) || 0) + (e.cost || 0));
  }
  return [...map.entries()].map(([subtype, cost]) => ({ subtype, cost }))
    .sort((a, b) => b.cost - a.cost);
}

// ---- Previsione prossimo rifornimento ----
export function nextRefuel(fuelEntries, opts = {}) {
  // In elettrico non si filtra sui "pieni": si guarda l'intervallo fra ricariche.
  const fuel = [...fuelEntries]
    .filter((e) => (opts.ev ? true : e.fullTank) && e.odometer > 0)
    .sort(byOdoAsc);
  if (fuel.length < 3) return null;
  const recent = fuel.slice(-6);
  let dKm = 0, dDays = 0, n = 0;
  for (let i = 1; i < recent.length; i++) {
    const km = recent[i].odometer - recent[i - 1].odometer;
    const days = (+new Date(recent[i].date) - +new Date(recent[i - 1].date)) / 86400000;
    if (km > 0 && km < 2000 && days > 0) { dKm += km; dDays += days; n++; }
  }
  if (!n) return null;
  const avgKm = dKm / n, avgDays = dDays / n;
  const last = recent[recent.length - 1];
  const predOdo = Math.round(last.odometer + avgKm);
  const predDate = new Date(+new Date(last.date) + avgDays * 86400000);
  const daysLeft = Math.round((predDate - Date.now()) / 86400000);
  return { odometer: predOdo, date: predDate.toISOString(), daysLeft, avgKm: Math.round(avgKm) };
}

// ---- Ripartizione dell'energia per fonte di ricarica (solo EV) ----
// La fonte è la leva principale sul costo al km: mostra quanti kWh arrivano
// da casa e quanto pesano invece le colonnine veloci.
export function sourceBreakdown(chargeEntries) {
  const map = new Map();
  let totKwh = 0, totPaid = 0, totCost = 0;
  for (const e of chargeEntries) {
    const k = e.source || 'Altro';
    if (!map.has(k)) map.set(k, { source: k, kwh: 0, paid: 0, cost: 0, n: 0 });
    const row = map.get(k);
    const q = qty(e);
    row.kwh += q; row.cost += (e.cost || 0); row.n++;
    row.paid += paidQty(e);
    totKwh += q; totPaid += paidQty(e); totCost += (e.cost || 0);
  }
  const rows = [...map.values()].map((r) => ({
    ...r,
    kwh: round(r.kwh, 1),
    pricePerKwh: r.paid > 0 ? round(r.cost / r.paid, 3) : 0,
    shareKwh: totKwh > 0 ? r.kwh / totKwh : 0,
  })).sort((a, b) => b.kwh - a.kwh);
  return {
    rows,
    totKwh: round(totKwh, 1),
    totCost: round(totCost, 2),
    avgPrice: totPaid > 0 ? round(totCost / totPaid, 3) : 0,
  };
}

// ---- Efficienza di ricarica (solo EV, richiede % batteria e capacità) ----
// Confronta i kWh entrati davvero in batteria con quelli erogati dalla presa.
// Il rapporto è tipicamente 0,85-0,92: la differenza è ciò che si paga e non
// finisce nella batteria (caricatore di bordo, condizionamento, freddo).
export function chargeEfficiency(chargeEntries, batteryCapacity) {
  if (!batteryCapacity || batteryCapacity <= 0) return null;
  let into = 0, drawn = 0, n = 0;
  for (const e of chargeEntries) {
    const q = qty(e);
    if (!(q > 0)) continue;
    if (e.drawnKwh > 0) continue; // qui l'efficienza è un dato inserito, non una misura
    if (!Number.isFinite(e.socFrom) || !Number.isFinite(e.socTo)) continue;
    const d = e.socTo - e.socFrom;
    if (!(d > 0)) continue;
    into += (d / 100) * batteryCapacity;
    drawn += q;
    n++;
  }
  if (n < 3 || drawn <= 0) return null;
  return { eff: round(into / drawn, 3), n, into: round(into, 1), drawn: round(drawn, 1) };
}

// Sotto-tipi di manutenzione proposti nei form
export const MAINT_SUBTYPES = [
  'Tagliando', 'Nuove gomme', 'Rotazione gomme', 'Gomme invernali', 'Batteria',
  'Tergicristalli', 'Freni', 'Revisione', 'Ispezione', 'Riparazione',
  'Assicurazione', 'Bollo', 'Pedaggi', 'Autolavaggio', 'AdBlue', 'Accessori', 'Altro',
];
// Su un elettrico l'AdBlue non esiste; servono invece cavo/wallbox e abbonamenti.
export const MAINT_SUBTYPES_EV = MAINT_SUBTYPES
  .filter((s) => s !== 'AdBlue')
  .flatMap((s) => (s === 'Accessori' ? ['Cavo/Wallbox', 'Abbonamento ricarica', s] : [s]));
export const maintSubtypes = (v) => (isEV(v) ? MAINT_SUBTYPES_EV : MAINT_SUBTYPES);
