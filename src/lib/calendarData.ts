// Raccolta Differenziata Porta a Porta — Grottazzolina (AP)
// Calendario 2026–2027 generato dal pattern ufficiale settimanale
//
// Pattern settimanale:
//   Domenica  → nessuna raccolta
//   Lunedì    → Umido Organico
//   Martedì   → Carta e Cartone
//   Mercoledì → Plastica
//   Giovedì   → Umido Organico
//   Venerdì   → Secco Non Riciclabile
//   Sabato    → Umido Organico + Vetro e Metalli
//
// Festività: il giorno di raccolta viene saltato e recuperato il primo
// giorno lavorativo successivo (lunedì–sabato, non festivo).
//
// Esempio: 15/08 (Ferragosto, sabato) → recupero lunedì 17/08.

export type CalendarData = {
  [key: string]: string[];
};

const weeklyPattern: Record<number, string[]> = {
  0: [],                                           // Domenica
  1: ["Umido Organico"],                           // Lunedì
  2: ["Carta e Cartone"],                          // Martedì
  3: ["Plastica"],                                 // Mercoledì
  4: ["Umido Organico"],                           // Giovedì
  5: ["Secco Non Riciclabile"],                    // Venerdì
  6: ["Umido Organico", "Vetro e Metalli"],        // Sabato
};

// Festività nazionali 2026–2027
// Nota: Pasqua 2026 cade domenica (5 apr) → nessun impatto raccolta
//       Ognissanti 2026 cade domenica (1 nov) → nessun impatto
const italianHolidays = new Set([
  // 2026
  "2026-01-01", // Capodanno (Gio)
  "2026-01-06", // Epifania (Mar)
  "2026-04-06", // Lunedì dell'Angelo (Lun)
  "2026-04-25", // Festa della Liberazione (Sab)
  "2026-05-01", // Festa del Lavoro (Ven)
  "2026-06-02", // Festa della Repubblica (Mar)
  "2026-08-15", // Ferragosto (Sab)
  "2026-12-08", // Immacolata Concezione (Mar)
  "2026-12-25", // Natale (Ven)
  "2026-12-26", // Santo Stefano (Sab)
  // 2027
  "2027-01-01", // Capodanno (Ven)
  "2027-01-06", // Epifania (Mer)
]);

/** Formatta una Date come "YYYY-MM-DD" */
const toDateStr = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Trova il primo giorno lavorativo successivo a `d`:
 * non domenica (getDay() !== 0) e non festività.
 */
const nextWorkingDay = (d: Date): Date => {
  const next = new Date(d);
  next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || italianHolidays.has(toDateStr(next))) {
    next.setDate(next.getDate() + 1);
  }
  return next;
};

/** Aggiunge items a un giorno nel dizionario, evitando duplicati */
const mergeItems = (data: CalendarData, dateStr: string, items: string[]): void => {
  if (!data[dateStr]) {
    data[dateStr] = [];
  }
  for (const item of items) {
    if (!data[dateStr].includes(item)) {
      data[dateStr].push(item);
    }
  }
};

// ─── Eccezioni manuali ───────────────────────────────────────────────────────
// Queste correzioni si applicano DOPO la generazione automatica del calendario.
// Ogni eccezione sovrascrive la logica standard di recupero per le festività.

const OVERRIDES = {
  /**
   * Rimuove item specifici da una data (generati erroneamente dall'algoritmo).
   */
  remove: {
    // Festa Repubblica 2/6: Carta anticipata al 1/6 (non al 3/6)
    "2026-06-03": ["Carta e Cartone"],
    // Immacolata 8/12: Carta posticipata al 12/12 (non al 9/12)
    "2026-12-09": ["Carta e Cartone"],
    // 12/12: raccolta solo Carta+Vetro — Umido sospeso quel sabato
    "2026-12-12": ["Umido Organico"],
    // 24/12: solo Secco — Umido sospeso quel giorno
    "2026-12-24": ["Umido Organico"],
    // Natale 25/12: Secco anticipato al 24/12 + S.Stefano 26/12 operativo
    // → rimuovere da 28/12 ciò che l'algo aveva accumulato
    "2026-12-28": ["Secco Non Riciclabile", "Vetro e Metalli"],
    // Capodanno 1/1/27: servizio non operativo, nessun recupero
    "2027-01-02": ["Secco Non Riciclabile"],
    // Epifania 6/1: Plastica posticipata al 9/1 (non al 7/1)
    "2027-01-07": ["Plastica"],
  } as Record<string, string[]>,

  /**
   * Aggiunge item a date specifiche (destinazioni di recupero manuali).
   */
  add: {
    // Festa Repubblica 2/6: Carta anticipata al 1/6
    "2026-06-01": ["Carta e Cartone"],
    // Immacolata 8/12: Carta posticipata al sabato 12/12
    "2026-12-12": ["Carta e Cartone"],
    // Natale 25/12: Secco anticipato al 24/12
    "2026-12-24": ["Secco Non Riciclabile"],
    // S. Stefano 26/12: servizio operativo — raccolta normale sabato
    "2026-12-26": ["Umido Organico", "Vetro e Metalli"],
    // Epifania 6/1: Plastica posticipata al sabato 9/1
    "2027-01-09": ["Plastica"],
  } as Record<string, string[]>,

  /**
   * Sostituisce completamente il contenuto di una data.
   */
  set: {
    // 31/12: eccezionalmente Secco al posto di Umido
    "2026-12-31": ["Secco Non Riciclabile"],
  } as Record<string, string[]>,
};

function applyOverrides(data: CalendarData): CalendarData {
  // remove
  for (const [dateStr, items] of Object.entries(OVERRIDES.remove)) {
    if (data[dateStr]) {
      data[dateStr] = data[dateStr].filter((i) => !items.includes(i));
      if (data[dateStr].length === 0) delete data[dateStr];
    }
  }
  // add
  for (const [dateStr, items] of Object.entries(OVERRIDES.add)) {
    mergeItems(data, dateStr, items);
  }
  // set
  for (const [dateStr, items] of Object.entries(OVERRIDES.set)) {
    data[dateStr] = [...items];
  }
  return data;
}

function generateCalendarData(): CalendarData {
  const data: CalendarData = {};
  const start = new Date("2026-01-01");
  const end = new Date("2027-01-31");

  const current = new Date(start);
  while (current <= end) {
    const dateStr = toDateStr(current);
    const dow = current.getDay();
    const items = weeklyPattern[dow];

    if (items && items.length > 0) {
      if (italianHolidays.has(dateStr)) {
        // Giorno festivo: sposta la raccolta al prossimo giorno lavorativo
        const recovery = nextWorkingDay(current);
        const recoveryStr = toDateStr(recovery);
        if (recovery <= end) {
          mergeItems(data, recoveryStr, items);
        }
      } else {
        mergeItems(data, dateStr, items);
      }
    }

    current.setDate(current.getDate() + 1);
  }

  return applyOverrides(data);
}

export const calendarData: CalendarData = generateCalendarData();
