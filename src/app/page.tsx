"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Home,
  CalendarDays,
  Trash2,
  Newspaper,
  Milk,
  Wine,
  Leaf,
  Sun,
  Moon,
  X,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  getDateFormat,
  getItemsForDate,
  getItemsForTomorrow,
  getItemsForWeek,
  getTodayFormat,
} from "@/lib/utils";
import { it } from "date-fns/locale";
import { format, addDays, startOfWeek } from "date-fns";

// ─── Types ──────────────────────────────────────────────────────────────────

enum Steps {
  HOME,
  CALENDAR,
}

interface WasteConfig {
  item: string;
  shortName: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>;
}

// ─── Waste type config ───────────────────────────────────────────────────────

const WASTE_CONFIG: WasteConfig[] = [
  {
    item: "Umido Organico",
    shortName: "Umido",
    bgColor: "#B5451B",
    textColor: "#ffffff",
    borderColor: "#8B3515",
    icon: Leaf,
  },
  {
    item: "Carta e Cartone",
    shortName: "Carta",
    bgColor: "#1B6FA8",
    textColor: "#ffffff",
    borderColor: "#145589",
    icon: Newspaper,
  },
  {
    item: "Plastica",
    shortName: "Plastica",
    bgColor: "#D4A017",
    textColor: "#1A1A1A",
    borderColor: "#A87C0D",
    icon: Milk,
  },
  {
    item: "Secco Non Riciclabile",
    shortName: "Secco",
    bgColor: "#5A636A",
    textColor: "#ffffff",
    borderColor: "#424B51",
    icon: Trash2,
  },
  {
    item: "Vetro e Metalli",
    shortName: "Vetro",
    bgColor: "#2E7D4F",
    textColor: "#ffffff",
    borderColor: "#1E5C3A",
    icon: Wine,
  },
];

// ─── Waste detail content (SI / NO lists) ───────────────────────────────────

const WASTE_DETAILS: Record<string, { si: string[]; no: string[]; note?: string }> = {
  "Umido Organico": {
    si: [
      "Scarti di frutta e verdura",
      "Avanzi di cibo cotto e crudo",
      "Fondi di caffè e filtri di tè",
      "Gusci d'uovo",
      "Fiori recisi e piante",
      "Pane, pasta, riso avanzati",
      "Salviette di carta sporcate di cibo",
      "Piccoli ossi e lische",
    ],
    no: [
      "Liquidi e brodi (scolare prima)",
      "Oli e grassi da cottura",
      "Sacchetti di plastica",
      "Pannolini e assorbenti",
      "Cenere e mozziconi",
      "Lettiere per animali",
      "Materiali non biodegradabili",
    ],
    note: "Usa sacchetti in mater-bi (biodegradabili). Ritiro: Lunedì, Giovedì, Sabato.",
  },
  "Carta e Cartone": {
    si: [
      "Giornali, riviste e quotidiani",
      "Scatole di cartone (appiattite)",
      "Buste e sacchetti di carta",
      "Quaderni, libri e fotocopie",
      "Tovaglioli di carta puliti",
      "Imballaggi di carta e cartoncino",
    ],
    no: [
      "Carta plastificata o cerata",
      "Carta oleata da forno",
      "Scontrini termici",
      "Scatole pizza con residui di cibo",
      "Fazzoletti e carta igienica usati",
      "Carta carbone e autocopiante",
    ],
    note: "Appiattire i cartoni per risparmiare spazio. Ritiro: Martedì.",
  },
  Plastica: {
    si: [
      "Bottiglie acqua e bibite (PET)",
      "Flaconi detergenti e shampoo (vuoti)",
      "Vaschette alimenti e film plastici",
      "Buste e sacchetti di plastica",
      "Contenitori yogurt e formaggi",
      "Retine per frutta e verdura",
    ],
    no: [
      "Contenitori con residui di vernice o solventi",
      "PVC rigido (tubi, profili)",
      "Giocattoli e oggetti in plastica dura",
      "Materiale elettrico ed elettronico",
      "Polistirolo (isola ecologica)",
    ],
    note: "Schiacciare bottiglie per ridurre il volume. Ritiro: Mercoledì.",
  },
  "Secco Non Riciclabile": {
    si: [
      "Oggetti misti non separabili",
      "Ceramiche e porcellane rotte",
      "Giocattoli rotti in materiali misti",
      "Posate monouso in plastica",
      "CD, DVD e cassette",
      "Assorbenti, pannolini e pannoloni",
    ],
    no: [
      "Materiali riciclabili (carta, plastica, vetro)",
      "Rifiuti organici e compostabili",
      "Batterie e pile (isola ecologica)",
      "Farmaci scaduti (farmacia)",
      "RAEE — elettrodomestici, cellulari",
      "Materiali pericolosi",
    ],
    note: "Usa il sacco grigio apposito. Ritiro: Venerdì.",
  },
  "Vetro e Metalli": {
    si: [
      "Bottiglie di vino, birra, bibite in vetro",
      "Barattoli e vasetti di vetro per alimenti",
      "Lattine di alluminio e ferro",
      "Scatolette di tonno, conserve, pelati",
      "Tappi metallici e capsule",
      "Bombolette spray vuote e senza pressione",
    ],
    no: [
      "Specchi e cristalli da finestra",
      "Ceramiche, porcellane e terracotte",
      "Lampadine e neon (isola ecologica)",
      "Lastre di vetro piane",
      "Vetro pyrex e temperato",
    ],
    note: "Raccolta ogni Sabato. Sciacquare i contenitori prima del conferimento.",
  },
};

const getConfig = (item: string): WasteConfig | undefined =>
  WASTE_CONFIG.find((c) => c.item === item);

// ─── WasteDetailSheet ────────────────────────────────────────────────────────

interface WasteDetailSheetProps {
  item: string;
  onClose: () => void;
  isDark: boolean;
}

const WasteDetailSheet = ({ item, onClose, isDark }: WasteDetailSheetProps) => {
  const cfg = getConfig(item);
  const details = WASTE_DETAILS[item];

  if (!cfg || !details) return null;
  const Icon = cfg.icon;

  const cardBg = isDark ? "#1E2E1E" : "#ffffff";
  const textColor = isDark ? "#E6F4DC" : "#2D3436";
  const textMuted = isDark ? "#7FA87F" : "#636E72";
  const noteBg = isDark ? "#131F13" : "#F4F9EE";

  return (
    // Radix Dialog: handles focus trap, Escape key, body scroll lock, ARIA
    <DialogPrimitive.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPrimitive.Portal>

        {/* Backdrop */}
        <DialogPrimitive.Overlay
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          style={{ animation: "overlayFadeIn 0.2s ease both" }}
        />

        {/* Sheet — bottom on mobile, centered modal on md+ */}
        <DialogPrimitive.Content
          className="waste-dialog fixed z-50 outline-none border-[3px]
                     bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-3xl
                     md:bottom-auto md:left-1/2 md:top-1/2 md:right-auto md:w-[500px] md:rounded-3xl"
          style={{
            backgroundColor: cardBg,
            borderColor: cfg.borderColor,
            scrollbarWidth: "none",
          }}
        >
          {/* Pull indicator — mobile only */}
          <div className="md:hidden flex justify-center pt-3 pb-1">
            <div className="w-12 h-1 rounded-full opacity-25" style={{ backgroundColor: textColor }} />
          </div>

          {/* ── Header ── */}
          <div
            className="px-6 pt-4 pb-5 flex flex-col gap-3"
            style={{ background: `linear-gradient(160deg, ${cfg.bgColor} 0%, ${cfg.bgColor}E0 100%)` }}
          >
            <div className="flex items-start justify-between">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
              >
                <Icon size={30} strokeWidth={1.5} color={cfg.textColor} />
              </div>
              <DialogPrimitive.Close
                className="rounded-full w-8 h-8 flex items-center justify-center transition-colors hover:bg-black/20 active:bg-black/30 mt-1"
                style={{ color: cfg.textColor }}
                aria-label="Chiudi"
              >
                <X size={18} strokeWidth={2.5} />
              </DialogPrimitive.Close>
            </div>
            <div>
              <DialogPrimitive.Title
                className="font-caveat text-3xl font-bold leading-tight"
                style={{ color: cfg.textColor }}
              >
                {item}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description
                className="font-nunito text-xs font-semibold mt-0.5 opacity-75 uppercase tracking-widest"
                style={{ color: cfg.textColor }}
              >
                Linee guida conferimento
              </DialogPrimitive.Description>
            </div>
          </div>

          {/* ── Content ── */}
          <div className="px-5 py-4 space-y-5">
            {/* SÌ */}
            <div>
              <h3
                className="font-nunito font-extrabold text-xs uppercase tracking-widest mb-3 flex items-center gap-1.5"
                style={{ color: "#27AE60" }}
              >
                <CheckCircle2 size={15} strokeWidth={2.5} />
                Cosa si butta
              </h3>
              <ul className="space-y-2">
                {details.si.map((entry, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm font-nunito" style={{ color: textColor }}>
                    <span
                      className="mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black"
                      style={{ backgroundColor: "#27AE6022", color: "#27AE60" }}
                    >✓</span>
                    {entry}
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-px" style={{ backgroundColor: isDark ? "#2E4A2E" : "#E8F2DC" }} />

            {/* NO */}
            <div>
              <h3
                className="font-nunito font-extrabold text-xs uppercase tracking-widest mb-3 flex items-center gap-1.5"
                style={{ color: "#E74C3C" }}
              >
                <XCircle size={15} strokeWidth={2.5} />
                Non gettare
              </h3>
              <ul className="space-y-2">
                {details.no.map((entry, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm font-nunito" style={{ color: textColor }}>
                    <span
                      className="mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black"
                      style={{ backgroundColor: "#E74C3C22", color: "#E74C3C" }}
                    >✗</span>
                    {entry}
                  </li>
                ))}
              </ul>
            </div>

            {/* Nota */}
            {details.note && (
              <div
                className="rounded-2xl px-4 py-3 text-sm font-nunito leading-snug flex items-start gap-2"
                style={{ backgroundColor: noteBg, color: textMuted }}
              >
                <span className="text-base shrink-0">ℹ️</span>
                <span>{details.note}</span>
              </div>
            )}

            {/* Link Ecoinnova */}
            <a
              href="https://www.ecoinnovasrl.it/raccolta-porta-a-porta-grottazzolina/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-nunito font-bold transition-opacity hover:opacity-80"
              style={{
                backgroundColor: cfg.bgColor + "22",
                color: cfg.bgColor,
                border: `1px solid ${cfg.bgColor}44`,
              }}
            >
              <ExternalLink size={14} strokeWidth={2.5} />
              Maggiori info su Ecoinnova
            </a>

            {/* Safe area spacer — mobile (home indicator) */}
            <div className="md:hidden" style={{ height: "max(0.75rem, env(safe-area-inset-bottom))" }} />
          </div>
        </DialogPrimitive.Content>

      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

// ─── WasteHeroCard ───────────────────────────────────────────────────────────

interface WasteHeroCardProps {
  item: string;
  index?: number;
  onClick?: (item: string) => void;
  animDelay?: number;
}

const WasteHeroCard = ({ item, index = 0, onClick, animDelay = 0 }: WasteHeroCardProps) => {
  const cfg = getConfig(item);
  if (!cfg) return null;
  const Icon = cfg.icon;
  const tiltClass = index % 2 === 0 ? "tilt-left" : "tilt-right";

  return (
    <button
      type="button"
      className={`${tiltClass} card-hover wiggle-hover rounded-3xl p-5 flex flex-col items-center gap-3 shadow-md border-2 w-full text-left focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 transition-transform`}
      style={{
        backgroundColor: cfg.bgColor,
        borderColor: cfg.borderColor,
        color: cfg.textColor,
        animation: `bounceIn 0.5s ease both`,
        animationDelay: `${animDelay}ms`,
        // @ts-expect-error focusRingColor
        "--tw-ring-color": cfg.bgColor,
      }}
      onClick={() => onClick?.(item)}
      aria-label={`Dettagli su ${item}`}
    >
      <Icon size={44} strokeWidth={1.5} color={cfg.textColor} />
      <span
        className="font-caveat text-2xl font-bold text-center leading-tight"
        style={{ color: cfg.textColor }}
      >
        {cfg.item}
      </span>
      <span
        className="text-[11px] font-nunito font-semibold opacity-80 flex items-center gap-1"
        style={{ color: cfg.textColor }}
      >
        <span>Tocca per info</span>
        <span>→</span>
      </span>
    </button>
  );
};

// ─── WeekPill ────────────────────────────────────────────────────────────────

const WeekPill = ({ item }: { item: string }) => {
  const cfg = getConfig(item);
  if (!cfg) return null;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap"
      style={{
        backgroundColor: cfg.bgColor,
        color: cfg.textColor,
        borderColor: cfg.borderColor,
      }}
    >
      {cfg.shortName}
    </span>
  );
};

// ─── Dark mode toggle ────────────────────────────────────────────────────────

const DarkModeToggle = ({
  isDark,
  onToggle,
}: {
  isDark: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Attiva modalità chiara" : "Attiva modalità scura"}
    className="relative w-12 h-6 rounded-full border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-1 shrink-0"
    style={{
      backgroundColor: isDark ? "var(--brand)" : "var(--border)",
      borderColor: isDark ? "var(--brand)" : "var(--border)",
    }}
  >
    <span
      className="absolute top-0.5 w-4 h-4 rounded-full shadow-sm transition-all duration-300 flex items-center justify-center"
      style={{
        left: isDark ? "calc(100% - 1.15rem)" : "0.1rem",
        backgroundColor: isDark ? "#131F13" : "#ffffff",
      }}
    >
      {isDark ? (
        <Moon size={9} strokeWidth={2} style={{ color: "var(--brand)" }} />
      ) : (
        <Sun size={9} strokeWidth={2} style={{ color: "#D4A017" }} />
      )}
    </span>
  </button>
);

// ─── Main component ──────────────────────────────────────────────────────────

export default function WasteScheduleApp() {
  const [step, setStep] = useState<Steps>(Steps.HOME);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isDark, setIsDark] = useState(false);
  const [detailItem, setDetailItem] = useState<string | null>(null);

  // Dark mode: sync with localStorage and document class
  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved !== null ? saved === "true" : prefersDark;
    setIsDark(initial);
    document.documentElement.classList.toggle("dark", initial);
  }, []);

  const toggleDark = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("darkMode", String(next));
      return next;
    });
  }, []);

  const tomorrow = getItemsForTomorrow();
  const weekItems = getItemsForWeek();
  const selectedItems = date ? getItemsForDate(date) : [];

  const weekDays = useMemo(() => {
    const now = new Date();
    const todayStr = format(now, "yyyy-MM-dd");
    const monday = startOfWeek(now, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(monday, i);
      const dStr = format(d, "yyyy-MM-dd");
      return {
        shortName: format(d, "EEE", { locale: it }).toUpperCase().slice(0, 3),
        num: format(d, "d"),
        isToday: dStr === todayStr,
        isPast: dStr < todayStr,
      };
    });
  }, []);

  // CSS var-based colors
  const bg = "var(--bg)";
  const card = "var(--card)";
  const text = "var(--text)";
  const textMuted = "var(--text-muted)";
  const border = "var(--border)";
  const brand = "var(--brand)";
  return (
    <div
      className="min-h-screen pb-24 md:pb-10 transition-colors duration-300"
      style={{ backgroundColor: bg, color: text }}
    >
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-40 border-b-2 transition-colors duration-300"
        style={{
          background: "var(--nav-bg)",
          backdropFilter: "blur(14px)",
          borderColor: border,
        }}
      >
        <div className="max-w-5xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl select-none" aria-hidden="true">
              ♻️
            </span>
            <h1
              className="font-caveat text-xl font-bold leading-none hidden sm:block"
              style={{ color: text }}
            >
              Raccolta{" "}
              <span className="title-underline" style={{ color: brand }}>
                Differenziata
              </span>
            </h1>
            <h1
              className="font-caveat text-xl font-bold leading-none sm:hidden"
              style={{ color: brand }}
            >
              ♻️ Rifiuti
            </h1>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Dark mode toggle */}
            <DarkModeToggle isDark={isDark} onToggle={toggleDark} />

            {/* Desktop nav */}
            <nav
              className="hidden md:flex items-center gap-1 rounded-full p-1 border-2 shadow-sm"
              style={{ backgroundColor: isDark ? "var(--card)" : "rgba(255,255,255,0.8)", borderColor: border }}
            >
              <button
                onClick={() => setStep(Steps.HOME)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold font-nunito transition-all duration-200"
                style={{
                  backgroundColor: step === Steps.HOME ? brand : "transparent",
                  color: step === Steps.HOME ? "#ffffff" : textMuted,
                }}
              >
                <Home size={14} />
                Home
              </button>
              <button
                onClick={() => setStep(Steps.CALENDAR)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold font-nunito transition-all duration-200"
                style={{
                  backgroundColor: step === Steps.CALENDAR ? brand : "transparent",
                  color: step === Steps.CALENDAR ? "#ffffff" : textMuted,
                }}
              >
                <CalendarDays size={14} />
                Calendario
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6 pt-6 space-y-8">

        {/* ══════════════ HOME ══════════════ */}
        {step === Steps.HOME && (
          <>
            <p
              className="font-caveat text-xl font-semibold tracking-wide fade-slide-up"
              style={{ color: brand }}
            >
              {getTodayFormat()}
            </p>

            {/* ── Tomorrow section ── */}
            <section className="fade-slide-up" style={{ animationDelay: "60ms" }}>
              <h2
                className="font-caveat text-3xl font-bold mb-4"
                style={{ color: text }}
              >
                <span style={{ color: brand }}>Domani</span>{" "}
                <span className="text-xl font-normal" style={{ color: textMuted }}>
                  si butta
                </span>
              </h2>

              {tomorrow.length > 0 ? (
                <div
                  className="grid gap-4"
                  style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}
                >
                  {tomorrow.map((item, i) => (
                    <WasteHeroCard
                      key={i}
                      item={item}
                      index={i}
                      onClick={setDetailItem}
                      animDelay={i * 80}
                    />
                  ))}
                </div>
              ) : (
                <div
                  className="flex items-center gap-3 rounded-3xl border-2 px-5 py-4 shadow-sm"
                  style={{ backgroundColor: card, borderColor: border }}
                >
                  <span className="text-3xl">🎉</span>
                  <p
                    className="font-caveat text-xl font-semibold"
                    style={{ color: textMuted }}
                  >
                    Nessuna raccolta domani!
                  </p>
                </div>
              )}
            </section>

            {/* ── Week section ── */}
            <section className="fade-slide-up" style={{ animationDelay: "120ms" }}>
              <h2
                className="font-caveat text-3xl font-bold mb-4"
                style={{ color: text }}
              >
                <span style={{ color: brand }}>Questa</span> settimana
              </h2>

              {/* Desktop: 7-column grid */}
              <div className="hidden md:grid grid-cols-7 gap-2">
                {weekDays.map((day, i) => {
                  const items = weekItems[i] || [];
                  return (
                    <div
                      key={i}
                      className="rounded-2xl p-3 flex flex-col items-center gap-2 border-2 transition-all"
                      style={{
                        backgroundColor: day.isToday ? card : day.isPast ? "transparent" : card,
                        borderColor: day.isToday ? brand : day.isPast ? isDark ? "#2A3A2A" : "#EBEBEB" : border,
                        opacity: day.isPast ? 0.55 : 1,
                        minHeight: 120,
                        boxShadow: day.isToday ? `0 0 0 2px ${brand}44` : "none",
                      }}
                    >
                      <div className="flex flex-col items-center">
                        <span
                          className="text-[9px] font-bold tracking-widest font-nunito uppercase"
                          style={{ color: textMuted }}
                        >
                          {day.shortName}
                        </span>
                        <span
                          className="font-caveat text-2xl font-bold leading-none"
                          style={{ color: day.isToday ? brand : text }}
                        >
                          {day.num}
                        </span>
                      </div>
                      <div
                        className="w-full h-px"
                        style={{ backgroundColor: day.isToday ? brand + "44" : border }}
                      />
                      <div className="flex flex-col gap-1 w-full items-center">
                        {items.length > 0 ? (
                          items.map((item, j) => <WeekPill key={j} item={item} />)
                        ) : (
                          <span className="text-lg mt-1" style={{ color: isDark ? "#2E4A2E" : "#DFE6E9" }}>
                            —
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile: list */}
              <div className="md:hidden space-y-2">
                {weekDays.map((day, i) => {
                  const items = weekItems[i] || [];
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-all"
                      style={{
                        backgroundColor: card,
                        borderColor: day.isToday ? brand : day.isPast ? (isDark ? "#2A3A2A" : "#EBEBEB") : border,
                        opacity: day.isPast ? 0.55 : 1,
                        boxShadow: day.isToday ? `0 0 0 2px ${brand}44` : "none",
                      }}
                    >
                      <div
                        className="flex flex-col items-center w-11 shrink-0"
                      >
                        <span
                          className="text-[9px] font-bold tracking-widest font-nunito uppercase"
                          style={{ color: textMuted }}
                        >
                          {day.shortName}
                        </span>
                        <span
                          className="font-caveat text-2xl font-bold leading-none"
                          style={{ color: day.isToday ? brand : text }}
                        >
                          {day.num}
                        </span>
                      </div>
                      <div
                        className="w-px self-stretch"
                        style={{ backgroundColor: day.isToday ? brand + "44" : border }}
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {items.length > 0 ? (
                          items.map((item, j) => <WeekPill key={j} item={item} />)
                        ) : (
                          <span className="text-sm font-nunito" style={{ color: textMuted }}>
                            Nessuna raccolta
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ── Info note ── */}
            <div
              className="flex items-start gap-3 rounded-2xl border-2 px-4 py-3 fade-slide-up"
              style={{
                backgroundColor: isDark ? "#1A2610" : "#FFF9E6",
                borderColor: isDark ? "#3A4A10" : "#F4D03F66",
                animationDelay: "200ms",
              }}
            >
              <span className="text-xl shrink-0 mt-0.5">ℹ️</span>
              <p className="font-nunito text-sm leading-snug" style={{ color: textMuted }}>
                <strong style={{ color: text }}>Pannolini e Pannoloni</strong> vengono ritirati
                giornalmente con sacchetti appositi. Il servizio è sospeso nei giorni festivi.
              </p>
            </div>
          </>
        )}

        {/* ══════════════ CALENDAR ══════════════ */}
        {step === Steps.CALENDAR && (
          <>
            <p
              className="font-caveat text-xl font-semibold tracking-wide fade-slide-up"
              style={{ color: brand }}
            >
              {getTodayFormat()}
            </p>

            <h2
              className="font-caveat text-3xl font-bold fade-slide-up"
              style={{ color: text, animationDelay: "40ms" }}
            >
              <span style={{ color: brand }}>Calendario</span> raccolta
            </h2>

            <div
              className="flex flex-col md:flex-row gap-6 items-start fade-slide-up"
              style={{ animationDelay: "80ms" }}
            >
              {/* Calendar picker */}
              <div
                className="relative rounded-3xl border-2 shadow-sm p-3 shrink-0 self-start w-full md:w-auto overflow-hidden"
                style={{ backgroundColor: card, borderColor: border }}
              >
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  locale={it}
                  classNames={isDark ? {
                    caption_label: "text-base font-semibold capitalize text-[#E6F4DC]",
                    weekday: "text-[#5A8060] w-9 text-center font-bold text-[0.65rem] uppercase tracking-wider pb-1",
                    day_button: "h-9 w-9 p-0 font-medium rounded-lg text-[#E6F4DC] hover:bg-[#2E4A2E] hover:text-[#E6F4DC] focus:outline-none focus:ring-2 focus:ring-[#8FD44C]/30 transition-colors",
                    selected: "bg-[#8FD44C] text-[#131F13] hover:bg-[#7BC23C] hover:text-[#131F13] font-bold rounded-lg shadow-sm",
                    today: "bg-[#1E3320] text-[#8FD44C] font-bold ring-1 ring-[#8FD44C]/60",
                    outside: "text-[#2E4A2E] opacity-50",
                    disabled: "text-[#1E2E1E] opacity-30 cursor-not-allowed",
                    button_previous: "pointer-events-auto h-7 w-7 flex items-center justify-center rounded-full text-[#5A8060] hover:text-[#E6F4DC] hover:bg-[#2E4A2E] transition-colors",
                    button_next: "pointer-events-auto h-7 w-7 flex items-center justify-center rounded-full text-[#5A8060] hover:text-[#E6F4DC] hover:bg-[#2E4A2E] transition-colors",
                  } : {}}
                />
              </div>

              {/* Date details */}
              <div className="flex-1 space-y-4 w-full">
                {date ? (
                  <>
                    <div
                      className="rounded-3xl border-2 px-5 py-4 shadow-sm"
                      style={{ backgroundColor: card, borderColor: border }}
                    >
                      <p
                        className="font-caveat text-2xl font-bold capitalize"
                        style={{ color: text }}
                      >
                        {getDateFormat(date)}
                      </p>
                    </div>

                    {selectedItems.length > 0 ? (
                      <div
                        className="grid gap-4"
                        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}
                      >
                        {selectedItems.map((item, i) => (
                          <WasteHeroCard
                            key={i}
                            item={item}
                            index={i}
                            onClick={setDetailItem}
                            animDelay={i * 80}
                          />
                        ))}
                      </div>
                    ) : (
                      <div
                        className="flex items-center gap-3 rounded-3xl border-2 px-5 py-5 shadow-sm"
                        style={{ backgroundColor: card, borderColor: border }}
                      >
                        <span className="text-3xl">✅</span>
                        <p
                          className="font-caveat text-xl font-semibold"
                          style={{ color: textMuted }}
                        >
                          Nessuna raccolta questo giorno
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div
                    className="flex items-center gap-3 rounded-3xl border-2 px-5 py-5 shadow-sm"
                    style={{ backgroundColor: card, borderColor: border }}
                  >
                    <span className="text-3xl">👆</span>
                    <p
                      className="font-caveat text-xl font-semibold"
                      style={{ color: textMuted }}
                    >
                      Seleziona una data dal calendario
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Waste type legend */}
            <div
              className="rounded-3xl border-2 p-5 shadow-sm fade-slide-up"
              style={{ backgroundColor: card, borderColor: border, animationDelay: "160ms" }}
            >
              <h3
                className="font-caveat text-xl font-bold mb-4"
                style={{ color: text }}
              >
                Legenda colori
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {WASTE_CONFIG.map((cfg, i) => {
                  const Icon = cfg.icon;
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-2 cursor-pointer rounded-xl px-2 py-1.5 transition-colors"
                      style={{ backgroundColor: isDark ? "#1A2E1A" : "transparent" }}
                      onClick={() => setDetailItem(cfg.item)}
                      role="button"
                      aria-label={`Dettagli ${cfg.item}`}
                    >
                      <div
                        className="w-7 h-7 rounded-full border-2 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: cfg.bgColor, borderColor: cfg.borderColor }}
                      >
                        <Icon size={13} strokeWidth={1.8} color={cfg.textColor} />
                      </div>
                      <span
                        className="font-nunito text-xs font-semibold leading-tight"
                        style={{ color: textMuted }}
                      >
                        {cfg.item}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </main>

      {/* ── Mobile bottom nav ── */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t-2 transition-colors duration-300"
        style={{
          background: "var(--nav-bg)",
          backdropFilter: "blur(14px)",
          borderColor: border,
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="flex items-center justify-around px-6 py-2">
          <button
            type="button"
            onClick={() => setStep(Steps.HOME)}
            className="flex flex-col items-center gap-1 px-5 py-2 rounded-2xl transition-all duration-200 font-nunito min-w-[5rem]"
            style={{
              backgroundColor: step === Steps.HOME ? brand : "transparent",
              color: step === Steps.HOME ? "#ffffff" : textMuted,
            }}
          >
            <Home size={22} strokeWidth={1.8} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
          </button>
          <button
            type="button"
            onClick={() => setStep(Steps.CALENDAR)}
            className="flex flex-col items-center gap-1 px-5 py-2 rounded-2xl transition-all duration-200 font-nunito min-w-[5rem]"
            style={{
              backgroundColor: step === Steps.CALENDAR ? brand : "transparent",
              color: step === Steps.CALENDAR ? "#ffffff" : textMuted,
            }}
          >
            <CalendarDays size={22} strokeWidth={1.8} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Calendario</span>
          </button>
        </div>
      </nav>

      {/* ── Waste detail sheet / modal ── */}
      {detailItem && (
        <WasteDetailSheet
          item={detailItem}
          onClose={() => setDetailItem(null)}
          isDark={isDark}
        />
      )}
    </div>
  );
}
