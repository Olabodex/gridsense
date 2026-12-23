"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  BatteryCharging,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CloudOff,
  Download,
  Flame,
  Gauge,
  History,
  House,
  Leaf,
  Lightbulb,
  Menu,
  Moon,
  Plus,
  ReceiptText,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  TrendingUp,
  Wallet,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  DAY,
  demoLedger,
  emptyLedger,
  forecast,
  kwh,
  monthSpending,
  parseBackup,
  scaled,
  simulate,
  type Ledger,
  type Reading,
  type Recharge,
  type Scenario,
} from "@/lib/domain";
import { repository, type Recovery } from "@/lib/storage";
import { captureForecast, startMeter } from "@/lib/lifecycle";
import {
  ForecastJournal,
  MeterHistory,
  RecoveryPanel,
} from "@/components/pilot-tools";
import { MeterScan } from "@/components/meter-scan";

const pages = [
  {
    id: "home",
    label: "Overview",
    icon: House,
    description: "Check your units. Plan your next recharge.",
  },
  {
    id: "forecast",
    label: "Unit forecast",
    icon: TrendingUp,
    description: "Plan your next recharge with the history you have.",
  },
  {
    id: "consumption",
    label: "Consumption",
    icon: Activity,
    description: "Understand the energy between your meter readings.",
  },
  {
    id: "readings",
    label: "Meter readings",
    icon: Gauge,
    description: "Your observations are the foundation of a useful forecast.",
  },
  {
    id: "recharges",
    label: "Recharges",
    icon: ReceiptText,
    description: "Keep purchases and applied units in the right place.",
  },
  {
    id: "appliances",
    label: "Appliance lab",
    icon: SlidersHorizontal,
    description: "Small changes, explored before you make them.",
  },
  {
    id: "savings",
    label: "Savings plan",
    icon: Leaf,
    description: "Practical possibilities, with their assumptions in view.",
  },
  {
    id: "budget",
    label: "Budget",
    icon: Wallet,
    description: "Give your electricity spending a little direction.",
  },
  {
    id: "settings",
    label: "Data & settings",
    icon: Settings2,
    description: "Your household data. Your device. Your control.",
  },
] as const;
type Page = (typeof pages)[number]["id"];
type Modal =
  | { type: "reading"; record?: Reading }
  | { type: "recharge"; record?: Recharge }
  | { type: "scenario"; record?: Scenario }
  | { type: "setup" }
  | { type: "meter" }
  | { type: "backup"; data: Ledger }
  | null;
const money = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(kobo / 100);
const number = (n: number) =>
  new Intl.NumberFormat("en-NG", { maximumFractionDigits: 2 }).format(n);
const date = (n: number, withTime = false) =>
  new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    ...(withTime
      ? { hour: "2-digit", minute: "2-digit", year: "numeric" }
      : {}),
  }).format(n);
const localTime = (n = Date.now()) =>
  new Date(n + 3600000).toISOString().slice(0, 16);
const timestamp = (raw: string) => {
  const n = Date.parse(raw + "+01:00");
  if (!Number.isFinite(n) || n > Date.now() + 60000)
    throw new Error("Use a valid observation time, no later than now.");
  return n;
};
function download(name: string, body: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`card ${className}`}>{children}</section>;
}
function Icon({ icon: I, size = 20 }: { icon: LucideIcon; size?: number }) {
  return <I size={size} strokeWidth={1.7} aria-hidden="true" />;
}
function Tag({ children, tone = "" }: { children: ReactNode; tone?: string }) {
  return <span className={`tag ${tone}`}>{children}</span>;
}
function Empty({
  icon: I = Gauge,
  title,
  children,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <I size={30} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<Ledger>(emptyLedger);
  const [personal, setPersonal] = useState<Ledger>(emptyLedger);
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [storageFailed, setStorageFailed] = useState(false);
  const [page, setPage] = useState<Page>("home");
  const [more, setMore] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [offline, setOffline] = useState(false);
  const [cacheReady, setCacheReady] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [install, setInstall] = useState<
    | (Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: string }>;
      })
    | null
  >(null);
  const formDialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const readingInput = useRef<HTMLInputElement>(null);
  const [ocrValue, setOcrValue] = useState<string | null>(null);
  const [recoveries, setRecoveries] = useState<Recovery[]>([]);
  const [lastBackup, setLastBackup] = useState<number | null>(null);
  const [updateWaiting, setUpdateWaiting] = useState(false);
  const refreshRecovery = async () => {
    try {
      setRecoveries(await repository.recovery());
    } catch {
      setError(
        "Could not load local recovery checkpoints. Existing data has not been changed.",
      );
    }
  };
  useEffect(() => {
    repository
      .load()
      .then((d) => {
        setData(
          new URLSearchParams(location.search).get("demo") === "1"
            ? demoLedger(Date.now() - 60000)
            : d,
        );
        setDemo(new URLSearchParams(location.search).get("demo") === "1");
        setPersonal(d);
        try {
          const stamp = Number(localStorage.getItem("gridsense-backup"));
          if (stamp > 0) setLastBackup(stamp);
        } catch {}
      })
      .catch(() => {
        setStorageFailed(true);
        setError(
          "Device storage could not be opened. Your existing data has not been overwritten. Please check browser storage permissions.",
        );
      })
      .finally(() => setLoading(false));
    const update = () => {
      const p = location.hash.slice(1);
      if (pages.some((x) => x.id === p)) setPage(p as Page);
    };
    update();
    window.addEventListener("hashchange", update);
    const net = () => setOffline(!navigator.onLine);
    net();
    window.addEventListener("online", net);
    window.addEventListener("offline", net);
    const t = setInterval(() => setNow(Date.now()), 60000);
    try {
      const saved = localStorage.getItem("gridsense-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
      else
        setTheme(
          matchMedia("(prefers-color-scheme: light)").matches
            ? "light"
            : "dark",
        );
    } catch {}
    const onInstall = (event: Event) => {
      event.preventDefault();
      setInstall(
        event as Event & {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: string }>;
        },
      );
    };
    window.addEventListener("beforeinstallprompt", onInstall);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((registration) => {
          registration.active?.postMessage("CHECK_READY");
          if (registration.waiting) setUpdateWaiting(true);
          registration.addEventListener("updatefound", () => {
            registration.installing?.addEventListener("statechange", () => {
              if (registration.waiting) setUpdateWaiting(true);
            });
          });
        })
        .catch(() =>
          setNotice(
            "Offline installation is unavailable. You can still use locally saved data while this page is open.",
          ),
        );
      const onMessage = (e: MessageEvent) => {
        if (e.data === "OFFLINE_READY") setCacheReady(true);
      };
      navigator.serviceWorker.addEventListener("message", onMessage);
      return () => {
        window.removeEventListener("hashchange", update);
        window.removeEventListener("online", net);
        window.removeEventListener("offline", net);
        window.removeEventListener("beforeinstallprompt", onInstall);
        navigator.serviceWorker.removeEventListener("message", onMessage);
        clearInterval(t);
      };
    }
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("online", net);
      window.removeEventListener("offline", net);
      window.removeEventListener("beforeinstallprompt", onInstall);
      clearInterval(t);
    };
  }, []);
  useEffect(() => {
    if (!more) return;
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMore(false);
        return;
      }
      if (e.key === "Tab") {
        const controls = [
          ...sidebarRef.current!.querySelectorAll<HTMLElement>(
            "a[href],button:not([disabled])",
          ),
        ].filter((x) => x.getClientRects().length > 0);
        const first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", keys);
    sidebarRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    return () => {
      document.removeEventListener("keydown", keys);
      moreButton.current?.focus();
    };
  }, [more]);
  useEffect(() => {
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [page]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("gridsense-theme", theme);
    } catch {}
  }, [theme]);
  useEffect(() => {
    if (modal) {
      setError("");
      setOcrValue(null);
      if (!formDialog.current?.open) formDialog.current?.showModal();
    } else formDialog.current?.close();
  }, [modal]);
  const navigate = (id: Page) => {
    setPage(id);
    location.hash = id;
    setMore(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const save = useCallback(
    async (
      next: Ledger,
      message = "Saved on this device.",
      snapshot = false,
    ) => {
      setBusy(true);
      setError("");
      try {
        if (storageFailed && !demo)
          throw new Error(
            "Personal saving is disabled because existing storage could not be loaded. Check browser permissions or explicitly clear this workspace in Data & settings.",
          );
        const candidate =
          snapshot && next.snapshots.length < 200
            ? captureForecast(next, Date.now())
            : next;
        const safe = parseBackup(JSON.stringify(candidate));
        if (!demo) {
          await repository.save(safe, message);
          setPersonal(safe);
          void repository
            .recovery()
            .then(setRecoveries)
            .catch(() => {});
        }
        setData(safe);
        setNotice(demo ? "Demo changes are temporary and synthetic." : message);
        return true;
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Unable to save. Your changes have not been committed.",
        );
        return false;
      } finally {
        setBusy(false);
      }
    },
    [demo, storageFailed],
  );
  const switchMode = () => {
    if (demo) {
      const url = new URL(location.href);
      url.searchParams.delete("demo");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      setData(personal);
      setDemo(false);
    } else {
      setData(demoLedger(Date.now() - 60000));
      setDemo(true);
    }
    setNotice("");
    setError("");
    setMore(false);
  };
  const f = forecast(data, now);
  const spend = monthSpending(data, now);
  const current = pages.find((p) => p.id === page)!;
  const recent = [...data.readings].sort((a, b) => b.at - a.at);
  const valid = f.intervals.filter((i) => i.valid);
  const monthlyBudget = data.budgetKobo;
  const budgetPercent = monthlyBudget ? (spend.kobo / monthlyBudget) * 100 : 0;
  const beginReading = () =>
    setModal(
      data.readings.length === 0 && data.name === "My household"
        ? { type: "setup" }
        : { type: "reading" },
    );
  const addButton = (
    <button
      className="button primary"
      disabled={busy || loading}
      onClick={beginReading}
    >
      <Plus size={18} />
      Add reading
    </button>
  );
  const deleteReading = async (id: string) => {
    if (
      confirm(
        "Delete this reading? Dependent intervals and forecasts will be recalculated.",
      )
    )
      await save({
        ...data,
        readings: data.readings.filter((r) => r.id !== id),
      });
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "");
    try {
      let next = { ...data };
      if (modal?.type === "setup") {
        next = {
          ...data,
          name: get("name").trim() || "My household",
          kind: get("kind") as Ledger["kind"],
        };
        if (await save(next)) {
          setModal({ type: "reading" });
        }
        return;
      }
      if (modal?.type === "meter") {
        const next = startMeter(
          data,
          get("meterName"),
          get("kind") as Ledger["kind"],
          get("reason") as "reset" | "replacement",
          timestamp(get("started")),
        );
        if (await save(next, "Before meter replacement / reset"))
          setModal(null);
        return;
      }
      if (modal?.type === "reading") {
        const at = timestamp(get("at"));
        if (data.readings.some((r) => r.at === at && r.id !== modal.record?.id))
          throw new Error(
            "A reading already exists at this time. Edit it or use the actual distinct time.",
          );
        const r: Reading = {
          id: modal.record?.id ?? crypto.randomUUID(),
          at,
          milliKwh: scaled(get("units"), 1000),
          note: get("note"),
          source: ocrValue
            ? "ocr-confirmed"
            : (modal.record?.source ?? "manual"),
        };
        const others = data.readings.filter((x) => x.id !== r.id);
        const candidate = { ...data, readings: [...others, r] };
        if (
          forecast(candidate, now).intervals.some((i) => !i.valid) &&
          !form.has("review")
        )
          throw new Error(
            "This creates an inconsistent interval. Check applied top-ups or tick the review confirmation to save it flagged.",
          );
        next = candidate;
      }
      if (modal?.type === "recharge") {
        const purchasedAt = timestamp(get("purchased"));
        const appliedAt = form.has("applied")
          ? timestamp(get("appliedAt"))
          : null;
        if (appliedAt !== null && appliedAt < purchasedAt)
          throw new Error(
            "Application time cannot be earlier than purchase time.",
          );
        const milliKwh = scaled(get("units"), 1000);
        if (!milliKwh)
          throw new Error("Credited units must be greater than zero.");
        const r: Recharge = {
          id: modal.record?.id ?? crypto.randomUUID(),
          purchasedAt,
          appliedAt,
          milliKwh,
          kobo: get("amount") ? scaled(get("amount"), 100) : null,
        };
        next = {
          ...data,
          recharges: [...data.recharges.filter((x) => x.id !== r.id), r],
        };
      }
      if (modal?.type === "scenario") {
        const values = ["watts", "hours", "proposedHours", "duty"].map((key) =>
          Number(get(key)),
        );
        if (values.some((v) => !Number.isFinite(v)))
          throw new Error("Enter valid scenario numbers.");
        next = {
          ...data,
          scenarios: [
            ...data.scenarios.filter((x) => x.id !== modal.record?.id),
            {
              id: modal.record?.id ?? crypto.randomUUID(),
              name: get("name").trim(),
              watts: values[0],
              hours: values[1],
              proposedHours: values[2],
              duty: values[3],
            },
          ],
        };
      }
      if (
        await save(
          next,
          "Saved on this device.",
          modal?.type === "reading" || modal?.type === "recharge",
        )
      )
        setModal(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check the form values.");
    }
  }
  const backup = async () => {
    if (storageFailed && !demo) {
      try {
        const raw = await repository.rawBackup();
        if (!raw) throw new Error("No stored record is available.");
        download(
          "gridsense-unvalidated-recovery.json",
          JSON.stringify(raw, null, 2),
        );
        setNotice(
          "Raw recovery export started. This file has not passed validation; keep it before clearing damaged storage.",
        );
      } catch {
        setError(
          "Unable to export the stored record. Existing data has not been changed.",
        );
      }
      return;
    }
    download(
      `gridsense-${demo ? "synthetic-demo" : "personal"}-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 2),
    );
    if (!demo) {
      const at = Date.now();
      setLastBackup(at);
      try {
        localStorage.setItem("gridsense-backup", String(at));
      } catch {}
    }
  };
  const importBackup = async (file: File) => {
    try {
      if (file.size > 2_000_000)
        throw new Error("Choose a JSON backup smaller than 2 MB.");
      const imported = parseBackup(await file.text());
      if (imported.synthetic !== demo)
        throw new Error(
          "Synthetic and personal records cannot be mixed. Switch to the matching mode before restoring.",
        );
      setModal({ type: "backup", data: imported });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to read this backup.");
    }
    if (fileInput.current) fileInput.current.value = "";
  };
  const csv = () => {
    const rows = [
      [
        "provenance",
        "type",
        "observed_or_purchased_at",
        "kWh",
        "gross_NGN",
        "applied_at",
      ],
      ...data.readings.map((r) => [
        demo ? "synthetic" : "user-reported",
        "reading",
        new Date(r.at).toISOString(),
        String(kwh(r.milliKwh)),
        "",
        "",
      ]),
      ...data.recharges.map((r) => [
        demo ? "synthetic" : "user-reported",
        "recharge",
        new Date(r.purchasedAt).toISOString(),
        String(kwh(r.milliKwh)),
        r.kobo === null ? "" : String(r.kobo / 100),
        r.appliedAt === null ? "" : new Date(r.appliedAt).toISOString(),
      ]),
    ];
    download(
      "gridsense-ledger.csv",
      rows
        .map((row) =>
          row.map((c) => '"' + c.replaceAll('"', '""') + '"').join(","),
        )
        .join("\r\n"),
      "text/csv",
    );
  };
  function ForecastSummary({ large = false }: { large?: boolean }) {
    return (
      <>
        <div className="section-label">
          <TrendingUp size={16} /> UNIT OUTLOOK{" "}
          <Tag tone="muted-tag">Estimated</Tag>
        </div>
        {f.ready ? (
          <>
            <h3 className={large ? "forecast-number" : "forecast-date"}>
              {date(f.early!)} <span>–</span> {date(f.late!)}
            </h3>
            <p className="forecast-explain">
              Estimated run-out window, if usage and supply stay similar.
            </p>
          </>
        ) : (
          <>
            <h3 className="forecast-date">
              {f.latest
                ? "Building a clearer picture"
                : "Your next recharge, planned."}
            </h3>
            <p className="forecast-explain">{f.reason}</p>
          </>
        )}
        <div className="forecast-foot">
          <span>
            <span className="dot" />{" "}
            {f.ready
              ? "Scenario range · not a guarantee"
              : `${f.count} valid intervals · ${number(f.days)} days`}
          </span>
          <button className="text-button" onClick={() => navigate("forecast")}>
            View forecast <ChevronRight size={15} />
          </button>
        </div>
      </>
    );
  }
  function UsageChart() {
    const max = Math.max(
      1,
      ...valid.slice(-8).map((i) => kwh(i.milliKwh) / i.days),
    );
    return (
      <>
        {valid.length ? (
          <>
            <div
              className="chart"
              role="img"
              aria-label="Derived average consumption per calendar day for each reading interval. Exact values in table on Consumption page."
            >
              {valid.slice(-8).map((i) => (
                <div className="bar-column" key={i.end}>
                  <span className="bar-value">
                    {number(kwh(i.milliKwh) / i.days)}
                  </span>
                  <div className="bar-track">
                    <div
                      className="bar"
                      style={{
                        height: `${(kwh(i.milliKwh) / i.days / max) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="bar-label">{date(i.end)}</span>
                </div>
              ))}
            </div>
            <p className="chart-caption">
              kWh / calendar day · derived interval averages, not daily
              measurements
            </p>
          </>
        ) : (
          <Empty icon={Activity} title="Your patterns start here">
            Add at least two readings to see energy used between them.
          </Empty>
        )}
      </>
    );
  }
  const showReadings = () => (
    <>
      {recent.length ? (
        <div
          className="table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Scrollable energy records"
        >
          <table>
            <thead>
              <tr>
                <th>Observed (WAT)</th>
                <th>{data.kind === "balance" ? "Balance" : "Register"}</th>
                <th>Source</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <td>
                    {date(r.at, true)}
                    {r.note && <small>{r.note}</small>}
                  </td>
                  <td className="numeric">{number(kwh(r.milliKwh))} kWh</td>
                  <td>
                    <Tag>
                      {demo
                        ? "Synthetic"
                        : r.source === "ocr-confirmed"
                          ? "OCR confirmed"
                          : "Reported"}
                    </Tag>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="text-button"
                        aria-label={`Edit reading from ${date(r.at, true)}`}
                        onClick={() => setModal({ type: "reading", record: r })}
                      >
                        Edit
                      </button>
                      <button
                        className="icon-button danger"
                        aria-label={`Delete reading from ${date(r.at, true)}`}
                        onClick={() => deleteReading(r.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="A fresh start for your meter">
          Record the remaining kWh shown on your meter. Your readings stay on
          this device.
        </Empty>
      )}
    </>
  );

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div
        ref={sidebarRef}
        role={more ? "dialog" : "complementary"}
        aria-modal={more ? true : undefined}
        className={`sidebar ${more ? "mobile-open" : ""}`}
        aria-label="Main navigation"
      >
        <a className="brand" href="#home" onClick={() => navigate("home")}>
          <span className="brand-mark">
            <Zap size={23} fill="currentColor" />
          </span>
          <span>
            GridSense<span className="brand-period">.</span>
          </span>
        </a>
        <p className="sidebar-label">YOUR ENERGY WORKSPACE</p>
        <nav>
          {pages.slice(0, 5).map((p) => (
            <button
              key={p.id}
              aria-current={page === p.id ? "page" : undefined}
              className={`nav-item ${page === p.id ? "active" : ""}`}
              onClick={() => navigate(p.id)}
            >
              <Icon icon={p.icon} />
              {p.label}
              {page === p.id && <span className="nav-active-dot" />}
            </button>
          ))}
          <p className="sidebar-label plan-label">PLAN SMARTER</p>
          {pages.slice(5, 8).map((p) => (
            <button
              key={p.id}
              aria-current={page === p.id ? "page" : undefined}
              className={`nav-item ${page === p.id ? "active" : ""}`}
              onClick={() => navigate(p.id)}
            >
              <Icon icon={p.icon} />
              {p.label}
              {p.id === "appliances" && <span className="small-tag">LAB</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="private-note">
            <ShieldCheck size={20} />
            <div>
              <strong>Private by design</strong>
              <span>On your device. In your control.</span>
            </div>
          </div>
          <button
            className={`nav-item ${page === "settings" ? "active" : ""}`}
            onClick={() => navigate("settings")}
          >
            <Settings2 size={20} />
            Data & settings
          </button>
          <button
            className="mode-button"
            disabled={busy || loading}
            onClick={switchMode}
          >
            <span className="avatar">{demo ? "D" : "H"}</span>
            <span>
              {demo ? "Demo household" : "My household"}
              <small>{demo ? "Synthetic data" : "Local workspace"}</small>
            </span>
            <ChevronDown size={15} />
          </button>
        </div>
        <button
          className="mobile-close icon-button"
          aria-label="Close menu"
          onClick={() => setMore(false)}
        >
          <X />
        </button>
      </div>
      {more && (
        <button
          className="menu-scrim"
          aria-label="Close menu"
          onClick={() => setMore(false)}
        />
      )}
      <div className="workspace" inert={more}>
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{current.label}</strong>
          </div>
          <a
            href="#home"
            className="mobile-brand"
            onClick={() => navigate("home")}
          >
            <Zap fill="currentColor" size={22} />
            GridSense.
          </a>
          <div className="topbar-right">
            <span className="device-status">
              <CloudOff size={15} />
              {offline ? "Offline · on this device" : "Stored on this device"}
            </span>
            <button
              className="icon-button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              className="icon-button"
              aria-label="View alerts and data status"
              onClick={() => {
                navigate("forecast");
                setNotice(
                  f.reason ||
                    "Your forecast is current. This app does not send guaranteed alerts while closed.",
                );
              }}
            >
              <Bell size={19} />
            </button>
            <span className="avatar small">{demo ? "D" : "H"}</span>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {demo && (
            <div className="demo-banner">
              <span>
                <Flame size={16} />
                <strong>Demo mode</strong>
                <span className="demo-long">
                  Explore GridSense with synthetic household data.
                </span>
                <span className="demo-short">Synthetic data</span>
              </span>
              <button disabled={busy || loading} onClick={switchMode}>
                Exit demo <X size={14} />
              </button>
            </div>
          )}
          {error && !modal && (
            <div role="alert" className="alert error">
              {error}
              <button
                className="icon-button"
                aria-label="Dismiss error"
                onClick={() => setError("")}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {notice && (
            <div role="status" className="alert">
              <span>
                <Check size={16} />
                {notice}
              </span>
              <button
                className="icon-button"
                aria-label="Dismiss message"
                onClick={() => setNotice("")}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {updateWaiting && (
            <div className="info-note">
              An app update is ready. Finish or save your entries and close all
              GridSense tabs to activate it. No forced reload will interrupt
              this form.
            </div>
          )}
          {!demo &&
            data.readings.length > 0 &&
            (!lastBackup || now - lastBackup > 7 * DAY) && (
              <div className="alert">
                <span>
                  Protect your meter history: export a JSON backup. Device
                  recovery checkpoints are not an off-device backup.
                </span>
                <button className="text-button" onClick={backup}>
                  Export backup
                </button>
              </div>
            )}
          <div className="page-heading">
            <div>
              <h1>
                {page === "home" ? "Your electricity, planned." : current.label}
              </h1>
              <p>{current.description}</p>
            </div>
            <div className="heading-actions">
              {page === "home" && !demo && (
                <button
                  className="button secondary"
                  disabled={busy || loading}
                  onClick={switchMode}
                >
                  <Flame size={17} />
                  Explore demo
                </button>
              )}
              {page === "home" && data.readings.length > 0 && (
                <button
                  className="button secondary"
                  disabled={busy || loading}
                  onClick={() => setModal({ type: "recharge" })}
                >
                  <ReceiptText size={17} />
                  Record recharge
                </button>
              )}
              {addButton}
            </div>
          </div>
          {loading ? (
            <Card>
              <Empty title="Opening your workspace">
                Reading locally stored household data…
              </Empty>
            </Card>
          ) : (
            <>
              {page === "home" && (
                <>
                  {data.kind === "balance" &&
                    f.latest &&
                    f.latest.milliKwh <= 10000 && (
                      <div className="alert" role="status">
                        <span>
                          <BatteryCharging size={18} />
                          Your last confirmed balance was{" "}
                          {number(kwh(f.latest.milliKwh))} kWh (10 kWh or less).
                          Check the meter before planning your recharge; this is
                          not a live balance.
                        </span>
                      </div>
                    )}
                  <section
                    className="planning-board"
                    aria-label="Your units and recharge plan"
                  >
                    <div className="balance-card">
                      <div className="section-label">
                        <BatteryCharging size={18} />
                        {data.kind === "balance"
                          ? "Last meter balance"
                          : "Last import register"}
                        <Tag>{demo ? "Synthetic" : "Reported"}</Tag>
                      </div>
                      <div className="balance-number">
                        {f.latest ? number(kwh(f.latest.milliKwh)) : "—"}
                        <span>kWh</span>
                      </div>
                      <p className="balance-time">
                        {f.latest
                          ? `Observed ${date(f.latest.at, true)} WAT`
                          : "Your first reading will appear here."}
                      </p>
                      <div className="card-bottom">
                        <span>
                          <ShieldCheck size={15} />
                          {f.latest
                            ? "Meter observation | not a live balance"
                            : "Start with the kWh shown on your meter."}
                        </span>
                        <button
                          className="text-button"
                          onClick={() => navigate("readings")}
                        >
                          History
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="forecast-card">
                      <ForecastSummary />
                    </div>
                  </section>
                  {!f.latest && (
                    <section
                      className="first-reading-guide"
                      aria-label="Get started"
                    >
                      <div>
                        <h2>Start with one reading.</h2>
                        <p>
                          Check the kWh display on your meter. Add the number
                          and time; we will build your usage history as you go.
                        </p>
                      </div>
                      <button className="text-button" onClick={beginReading}>
                        Set up my meter
                        <ChevronRight size={16} />
                      </button>
                    </section>
                  )}
                  <dl
                    className="summary-strip"
                    aria-label="Recent usage and spending"
                  >
                    <div>
                      <dt>Daily usage average</dt>
                      <dd>
                        {valid.length ? number(f.average) : "—"}
                        <small>kWh / day</small>
                      </dd>
                      <dd className="summary-caption">
                        Derived from recorded intervals
                      </dd>
                    </div>
                    <div>
                      <dt>Spent this month</dt>
                      <dd>{money(spend.kobo)}</dd>
                      <dd className="summary-caption">
                        Recorded purchases
                        {spend.missing
                          ? ` | ${spend.missing} missing amounts`
                          : ""}
                      </dd>
                    </div>
                    <div>
                      <dt>Meter observations</dt>
                      <dd>
                        {data.readings.length}
                        <small>readings</small>
                      </dd>
                      <dd className="summary-caption">
                        {number(f.days)} days of valid history
                      </dd>
                    </div>
                  </dl>
                  <div className="content-grid">
                    <Card className="usage-card">
                      <div className="card-heading">
                        <div>
                          <h2>Your consumption story</h2>
                          <p>A clearer picture with every reading.</p>
                        </div>
                        <button
                          className="text-button"
                          onClick={() => navigate("consumption")}
                        >
                          Details <ChevronRight size={16} />
                        </button>
                      </div>
                      <UsageChart />
                    </Card>
                    <Card className="plan-card">
                      <Leaf size={23} aria-hidden="true" />
                      <h2>Make a plan for your appliances.</h2>
                      <p>
                        Explore the cost of your appliances and see what a
                        change in routine could mean.
                      </p>
                      <button
                        className="button primary"
                        onClick={() => navigate("appliances")}
                      >
                        <SlidersHorizontal size={17} />
                        Open appliance lab
                      </button>
                      <span className="card-disclaimer">
                        Simulations, not measured appliance use.
                      </span>
                    </Card>
                  </div>
                  <div className="content-grid lower-grid">
                    <Card>
                      <div className="card-heading">
                        <div>
                          <h2>Recent meter readings</h2>
                          <p>Your latest reported observations.</p>
                        </div>
                        <button
                          className="text-button"
                          onClick={() => navigate("readings")}
                        >
                          View all <ChevronRight size={16} />
                        </button>
                      </div>
                      {recent.length ? (
                        <div className="recent-list">
                          {recent.slice(0, 3).map((r) => (
                            <div className="recent-row" key={r.id}>
                              <span className="square-icon">
                                <Gauge size={18} />
                              </span>
                              <div>
                                <strong>Meter balance</strong>
                                <span>{date(r.at, true)} WAT</span>
                              </div>
                              <strong className="recent-value">
                                {number(kwh(r.milliKwh))}
                                <small> kWh</small>
                              </strong>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <Empty title="No readings yet">
                          Start with the number on your meter.
                        </Empty>
                      )}
                    </Card>
                    <Card>
                      <div className="card-heading">
                        <div>
                          <h2>This month’s budget</h2>
                          <p>Plan around your recorded purchases.</p>
                        </div>
                        <Wallet size={20} />
                      </div>
                      <div className="budget-figures">
                        <strong>{money(spend.kobo)}</strong>
                        <span>
                          of{" "}
                          {monthlyBudget
                            ? money(monthlyBudget)
                            : "a budget you set"}
                        </span>
                      </div>
                      <div className="progress">
                        <span
                          style={{ width: `${Math.min(100, budgetPercent)}%` }}
                        />
                      </div>
                      <p className="muted">
                        {monthlyBudget
                          ? `${number(budgetPercent)}% of your monthly purchase budget`
                          : "Set a budget that works for your household."}
                      </p>
                      <button
                        className="text-button"
                        onClick={() => navigate("budget")}
                      >
                        {monthlyBudget
                          ? "Manage budget"
                          : "Set a monthly budget"}
                        <ChevronRight size={16} />
                      </button>
                    </Card>
                  </div>
                </>
              )}
              {page === "forecast" && (
                <>
                  <ForecastJournal
                    data={data}
                    now={now}
                    save={save}
                    busy={busy}
                  />
                  <div className="content-grid">
                    <Card className="forecast-card big-forecast">
                      <ForecastSummary large />
                      <div className="forecast-metrics">
                        <div>
                          <span>Recent rate</span>
                          <strong>{number(f.average)} kWh/day</strong>
                        </div>
                        <div>
                          <span>Valid history</span>
                          <strong>{number(f.days)} days</strong>
                        </div>
                      </div>
                    </Card>
                    <Card>
                      <div className="card-heading">
                        <h2>What makes a useful forecast?</h2>
                        <CircleHelp size={20} />
                      </div>
                      <ul className="check-list">
                        {[
                          [!!f.latest, "A confirmed remaining-unit reading"],
                          [
                            f.count >= 3 && f.days >= 7,
                            "7 days and 3 intervals of at least 6 hours",
                          ],
                          [
                            !!f.latest && now - f.latest.at <= 2 * DAY,
                            "A reading within the last 48 hours",
                          ],
                          [data.complete, "All applied top-ups recorded"],
                        ].map(([ok, label]) => (
                          <li key={String(label)}>
                            <span
                              className={
                                ok ? "check-circle done" : "check-circle"
                              }
                            >
                              {ok ? <Check size={14} /> : <span />}
                            </span>
                            {label}
                          </li>
                        ))}
                      </ul>
                      <label className="check-field">
                        <input
                          type="checkbox"
                          checked={data.complete}
                          disabled={busy}
                          onChange={(e) =>
                            void save(
                              { ...data, complete: e.target.checked },
                              "Top-up completeness updated.",
                              true,
                            )
                          }
                        />
                        I have recorded every applied top-up between these
                        readings.
                      </label>
                    </Card>
                  </div>
                  <Card>
                    <h2>How the estimate works</h2>
                    <div className="explanation-grid">
                      <div>
                        <span className="square-icon">
                          <BookOpen size={20} />
                        </span>
                        <h3>Start with observations</h3>
                        <p>
                          Usage equals the opening balance plus units applied,
                          minus the closing balance.
                        </p>
                      </div>
                      <div>
                        <span className="square-icon">
                          <TrendingUp size={20} />
                        </span>
                        <h3>Use recent history</h3>
                        <p>
                          A time-weighted daily average summarizes valid recent
                          intervals of at least 6 hours. Shorter intervals
                          remain in history but are too sensitive to timing and
                          display rounding for forecasting. The scenario window
                          uses the observed positive rate extremes.
                        </p>
                      </div>
                      <div>
                        <span className="square-icon">
                          <CircleHelp size={20} />
                        </span>
                        <h3>Keep uncertainty visible</h3>
                        <p>
                          Outages, guests, new appliances and missed top-ups can
                          change the result. This range is not a calibrated
                          confidence interval.
                        </p>
                      </div>
                    </div>
                    <div className="info-note">
                      No predictive accuracy has been validated yet. Your real
                      meter history will help evaluate the baseline; synthetic
                      demo data proves no accuracy claim.
                    </div>
                  </Card>
                </>
              )}
              {page === "consumption" && (
                <>
                  <div className="stats-grid">
                    <Card>
                      <span className="stat-label">
                        Valid recent daily average
                      </span>
                      <div className="stat-value">
                        {valid.length ? number(f.average) : "—"}
                        <small>kWh</small>
                      </div>
                      <p>Calendar-day average includes outages.</p>
                    </Card>
                    <Card>
                      <span className="stat-label">
                        Valid recorded intervals
                      </span>
                      <div className="stat-value">{valid.length}</div>
                      <p>Intervals are calculated between observations.</p>
                    </Card>
                    <Card>
                      <span className="stat-label">Needs review</span>
                      <div className="stat-value">
                        {f.intervals.filter((i) => !i.valid).length}
                      </div>
                      <p>Flagged intervals are excluded from estimates.</p>
                    </Card>
                  </div>
                  <Card>
                    <div className="card-heading">
                      <div>
                        <h2>Usage between readings</h2>
                        <p>Each bar represents an interval average.</p>
                      </div>
                      <Tag>Derived</Tag>
                    </div>
                    <UsageChart />
                  </Card>
                  <Card>
                    <h2>Interval breakdown</h2>
                    {f.intervals.length ? (
                      <div
                        className="table-wrap"
                        tabIndex={0}
                        role="region"
                        aria-label="Scrollable energy records"
                      >
                        <table>
                          <thead>
                            <tr>
                              <th>Period (WAT)</th>
                              <th>Total used</th>
                              <th>Daily average</th>
                              <th>Quality</th>
                            </tr>
                          </thead>
                          <tbody>
                            {f.intervals.map((i) => (
                              <tr key={i.end}>
                                <td>
                                  {date(i.start)} – {date(i.end)}
                                  <small>{number(i.days)} elapsed days</small>
                                </td>
                                <td>
                                  {i.valid
                                    ? `${number(kwh(i.milliKwh))} kWh`
                                    : "—"}
                                </td>
                                <td>
                                  {i.valid
                                    ? `${number(kwh(i.milliKwh) / i.days)} kWh`
                                    : "—"}
                                </td>
                                <td>
                                  {i.valid ? (
                                    <Tag>Valid interval</Tag>
                                  ) : (
                                    <span className="warning-text">
                                      {i.reason}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <Empty icon={Activity} title="No intervals yet">
                        Two compatible meter observations create your first
                        interval.
                      </Empty>
                    )}
                  </Card>
                </>
              )}
              {page === "readings" && (
                <>
                  <MeterHistory data={data} />
                  <Card>
                    <div className="card-heading">
                      <div>
                        <h2>Your meter history</h2>
                        <p>
                          Reported{" "}
                          {data.kind === "balance"
                            ? "remaining balances"
                            : "cumulative imports"}
                          , not live readings.
                        </p>
                      </div>
                      <Tag>{data.readings.length} records</Tag>
                    </div>
                    {showReadings()}
                    <div className="info-note">
                      Meter replaced, reset or switched displays? Export your
                      current history before starting a new meter workspace.
                      Never combine different meters in one ledger.
                    </div>
                  </Card>
                </>
              )}
              {page === "recharges" && (
                <Card>
                  <div className="card-heading">
                    <div>
                      <h2>Electricity recharge ledger</h2>
                      <p>
                        Purchases track spending. Applied units explain balance
                        changes.
                      </p>
                    </div>
                    <button
                      className="button secondary"
                      onClick={() => setModal({ type: "recharge" })}
                    >
                      <Plus size={17} />
                      Record recharge
                    </button>
                  </div>
                  {data.recharges.length ? (
                    <div
                      className="table-wrap"
                      tabIndex={0}
                      role="region"
                      aria-label="Scrollable energy records"
                    >
                      <table>
                        <thead>
                          <tr>
                            <th>Purchased (WAT)</th>
                            <th>Credited units</th>
                            <th>Gross paid</th>
                            <th>Applied to meter</th>
                            <th>Manage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...data.recharges]
                            .sort((a, b) => b.purchasedAt - a.purchasedAt)
                            .map((r) => (
                              <tr key={r.id}>
                                <td>{date(r.purchasedAt, true)}</td>
                                <td>{number(kwh(r.milliKwh))} kWh</td>
                                <td>
                                  {r.kobo === null
                                    ? "Not recorded"
                                    : money(r.kobo)}
                                </td>
                                <td>
                                  {r.appliedAt ? (
                                    <>
                                      <Tag tone="green-tag">Applied</Tag>
                                      <small>{date(r.appliedAt, true)}</small>
                                    </>
                                  ) : (
                                    <Tag>Not yet applied</Tag>
                                  )}
                                </td>
                                <td>
                                  <div className="table-actions">
                                    <button
                                      className="text-button"
                                      onClick={() =>
                                        setModal({
                                          type: "recharge",
                                          record: r,
                                        })
                                      }
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="icon-button danger"
                                      aria-label={`Delete recharge purchased ${date(r.purchasedAt, true)}`}
                                      onClick={() => {
                                        if (
                                          confirm(
                                            "Delete this recharge? Spending and interval calculations will change.",
                                          )
                                        )
                                          void save({
                                            ...data,
                                            recharges: data.recharges.filter(
                                              (t) => t.id !== r.id,
                                            ),
                                          });
                                      }}
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <Empty
                      icon={ReceiptText}
                      title="Keep your next recharge in view"
                    >
                      Record credited units from your receipt, then mark when
                      you actually apply them.
                    </Empty>
                  )}
                  <div className="info-note">
                    Gross payment may include fees, taxes or debt. It does not
                    establish your official energy tariff. No payment processing
                    takes place here.
                  </div>
                </Card>
              )}
              {page === "appliances" && (
                <>
                  <div className="lab-intro">
                    <div>
                      <h2>Explore a change in your routine.</h2>
                      <p>
                        Try different usage hours. See the energy difference.
                        <br />
                        Make a decision with the assumptions in front of you.
                      </p>
                      <button
                        className="button primary"
                        onClick={() => setModal({ type: "scenario" })}
                      >
                        <Plus size={17} />
                        Add appliance scenario
                      </button>
                    </div>
                  </div>
                  <div className="info-note">
                    {data.tariffKobo === null
                      ? "No tariff set. Energy estimates still work; add your own tariff in Budget to see costs."
                      : `Cost assumption: ${money(data.tariffKobo)} / kWh, user-entered. Verify it against your receipt.`}{" "}
                    These are scenarios, not appliance measurements.
                  </div>
                  <div className="appliance-grid">
                    {data.scenarios.map((s) => {
                      const sim = simulate(s, data.tariffKobo);
                      return (
                        <Card key={s.id}>
                          <div className="card-heading">
                            <span className="square-icon">
                              <Zap size={21} />
                            </span>
                            <button
                              className="icon-button danger"
                              aria-label={`Delete ${s.name} scenario`}
                              onClick={() => {
                                if (confirm("Delete this appliance scenario?"))
                                  void save({
                                    ...data,
                                    scenarios: data.scenarios.filter(
                                      (t) => t.id !== s.id,
                                    ),
                                  });
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <h2>{s.name}</h2>
                          <p>
                            {s.watts} W · {s.hours} h/day ·{" "}
                            {number(s.duty * 100)}% duty
                          </p>
                          <div className="scenario-number">
                            {number(sim.baseline)}
                            <span>kWh / 30 days</span>
                          </div>
                          <div className="scenario-change">
                            <Leaf size={16} />
                            {s.proposedHours} h/day instead:{" "}
                            {number(Math.abs(sim.saving))} kWh{" "}
                            {sim.saving >= 0
                              ? "potential reduction"
                              : "additional usage"}
                          </div>
                          <p className="scenario-cost">
                            {sim.savingKobo === null
                              ? "Set a tariff to estimate cost savings."
                              : `${money(Math.abs(sim.savingKobo))} potential ${sim.savingKobo >= 0 ? "savings" : "increase"} / 30 days`}
                          </p>
                          <div className="scenario-footer">
                            <Tag>Estimated</Tag>
                            <button
                              className="text-button"
                              onClick={() =>
                                setModal({ type: "scenario", record: s })
                              }
                            >
                              Edit assumptions
                            </button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                  {!data.scenarios.length && (
                    <Card>
                      <Empty
                        icon={SlidersHorizontal}
                        title="Start with one appliance"
                      >
                        Use its rated watts and an estimate of its daily usage.
                        You can model a change without claiming a measurement.
                      </Empty>
                    </Card>
                  )}
                </>
              )}
              {page === "savings" && (
                <>
                  <Card className="savings-intro">
                    <span className="leaf-symbol">
                      <Leaf size={28} />
                    </span>
                    <h2>Better choices start with better questions.</h2>
                    <p>
                      These suggestions use your recorded history and saved
                      scenarios. Potential savings are estimates, never a
                      promise.
                    </p>
                  </Card>
                  <div className="suggestion-list">
                    {!f.ready && (
                      <Card>
                        <Tag>PLANNING HABIT</Tag>
                        <h2>Give your forecast a stronger foundation</h2>
                        <p>
                          {f.reason} Try reading the same display at a
                          convenient, regular time and record each applied
                          top-up.
                        </p>
                        <button
                          className="button secondary"
                          onClick={beginReading}
                        >
                          Add a reading
                        </button>
                      </Card>
                    )}
                    {data.scenarios
                      .filter((s) => simulate(s, data.tariffKobo).saving > 0)
                      .map((s) => {
                        const sim = simulate(s, data.tariffKobo);
                        return (
                          <Card key={s.id}>
                            <Tag tone="green-tag">BASED ON YOUR SCENARIO</Tag>
                            <h2>
                              Explore {s.name.toLowerCase()} for{" "}
                              {s.proposedHours} hours a day
                            </h2>
                            <p>
                              Compared with {s.hours} hours, your {s.watts} W,{" "}
                              {number(s.duty * 100)}% duty assumption gives{" "}
                              {number(sim.saving)} kWh less over 30 days
                              {sim.savingKobo === null
                                ? "."
                                : `, or ${money(sim.savingKobo)} at your entered tariff.`}
                            </p>
                            <p>
                              This is not evidence of actual appliance usage or
                              realized savings. Consider comfort and essential
                              needs before changing a routine.
                            </p>
                            <button
                              className="text-button"
                              onClick={() => navigate("appliances")}
                            >
                              Review assumptions <ChevronRight size={16} />
                            </button>
                          </Card>
                        );
                      })}
                    <Card>
                      <Tag>GENERAL GUIDANCE</Tag>
                      <h2>Start with what you can verify</h2>
                      <p>
                        Check appliance labels, your current tariff receipt and
                        the meter’s kWh display. Better inputs make your what-if
                        comparisons more useful.
                      </p>
                      <p>
                        Do not add overlapping scenario savings together or
                        reduce essential medical equipment, refrigeration or
                        necessary cooling.
                      </p>
                    </Card>
                  </div>
                </>
              )}
              {page === "budget" && (
                <>
                  <div className="content-grid">
                    <Card>
                      <h2>Your purchase budget</h2>
                      <div className="budget-figures big">
                        <strong>{money(spend.kobo)}</strong>
                        <span>recorded this month</span>
                      </div>
                      <div className="progress">
                        <span
                          style={{ width: `${Math.min(100, budgetPercent)}%` }}
                        />
                      </div>
                      <p>
                        {monthlyBudget
                          ? `${money(Math.abs(monthlyBudget - spend.kobo))} ${spend.kobo > monthlyBudget ? "over" : "remaining against"} your recorded purchase budget`
                          : "Set a monthly budget to follow your purchases."}
                      </p>
                      {spend.missing > 0 && (
                        <div className="warning-text">
                          {spend.missing} recharge amount(s) missing. Spending
                          is incomplete.
                        </div>
                      )}
                      <p className="muted">
                        Purchase spending is not the cost of energy consumed
                        this month.
                      </p>
                    </Card>
                    <Card>
                      <h2>Set your assumptions</h2>
                      <form
                        key={`${demo}-${data.budgetKobo}-${data.tariffKobo}`}
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const fd = new FormData(e.currentTarget);
                          try {
                            await save({
                              ...data,
                              budgetKobo: fd.get("budget")
                                ? scaled(String(fd.get("budget")), 100)
                                : null,
                              tariffKobo: fd.get("tariff")
                                ? scaled(String(fd.get("tariff")), 100)
                                : null,
                            });
                          } catch (e) {
                            setError((e as Error).message);
                          }
                        }}
                      >
                        <label>
                          Monthly purchase budget (NGN)
                          <input
                            name="budget"
                            inputMode="decimal"
                            defaultValue={
                              monthlyBudget === null ? "" : monthlyBudget / 100
                            }
                            placeholder="e.g. 25000"
                          />
                        </label>
                        <label>
                          Assumed electricity tariff (NGN/kWh)
                          <input
                            name="tariff"
                            inputMode="decimal"
                            defaultValue={
                              data.tariffKobo === null
                                ? ""
                                : data.tariffKobo / 100
                            }
                            placeholder="From your current receipt"
                          />
                        </label>
                        <p className="form-help">
                          Optional, user-entered cost assumption. Tariffs vary;
                          no automatic tariff lookup is performed. Clearing a
                          field removes the assumption.
                        </p>
                        <button disabled={busy} className="button primary">
                          Save budget & tariff
                        </button>
                      </form>
                    </Card>
                  </div>
                  <Card>
                    <h2>Keep spending and consumption separate</h2>
                    <p>
                      Prepaid units bought today may be used over several weeks.
                      This budget follows your recorded purchases in the
                      Africa/Lagos calendar month. Appliance costs use your
                      entered tariff as a scenario assumption, not a
                      utility-verified rate.
                    </p>
                    <button
                      className="text-button"
                      onClick={() => navigate("recharges")}
                    >
                      Review recharge purchases <ChevronRight size={16} />
                    </button>
                  </Card>
                </>
              )}
              {page === "settings" && (
                <div className="settings-grid">
                  {!demo && (
                    <RecoveryPanel
                      items={recoveries}
                      onRestore={(d) => setModal({ type: "backup", data: d })}
                      onRefresh={() => void refreshRecovery()}
                      busy={busy}
                    />
                  )}
                  <Card>
                    <h2>Meter replacement or reset</h2>
                    <p>
                      Active segment: {data.meter.name}. Archive the current
                      meter without deleting its readings. New-meter forecasts
                      start with fresh observations; household purchase spending
                      still includes archived records.
                    </p>
                    <button
                      className="button secondary"
                      disabled={busy}
                      onClick={() => setModal({ type: "meter" })}
                    >
                      Start meter replacement / reset
                    </button>
                  </Card>
                  <Card>
                    <div className="card-heading">
                      <h2>Your data, on your terms</h2>
                      <ShieldCheck size={22} />
                    </div>
                    <p>
                      Readings, recharges and scenarios are stored in this
                      browser using IndexedDB. There is no account, cloud backup
                      or device sync. Clearing browser data or losing this
                      device may erase them.
                    </p>
                    <div className="settings-actions">
                      <button className="button primary" onClick={backup}>
                        <ArrowDownToLine size={17} />
                        Export JSON backup
                      </button>
                      <button
                        className="button secondary"
                        onClick={() => fileInput.current?.click()}
                      >
                        <ArrowUpFromLine size={17} />
                        Restore JSON
                      </button>
                      <button className="button secondary" onClick={csv}>
                        <Download size={17} />
                        Export CSV
                      </button>
                    </div>
                    <input
                      ref={fileInput}
                      type="file"
                      accept=".json,application/json"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void importBackup(file);
                      }}
                    />
                    <p className="form-help">
                      JSON restores the complete workspace. CSV is for analysis
                      only. Exports contain household records; store them
                      somewhere you trust.
                    </p>
                    <button
                      className="text-button"
                      onClick={async () => {
                        if (navigator.storage?.persist) {
                          const granted = await navigator.storage.persist();
                          setNotice(
                            granted
                              ? "Persistent storage granted. Export backups are still essential."
                              : "Persistent storage was not granted. Export regular backups.",
                          );
                        } else
                          setNotice(
                            "Persistent storage requests are not supported in this browser.",
                          );
                      }}
                    >
                      Request persistent device storage
                    </button>
                  </Card>
                  <Card>
                    <h2>Make yourself at home</h2>
                    <label>
                      Appearance
                      <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                      >
                        <option value="dark">Midnight green · dark</option>
                        <option value="light">Daylight · light</option>
                      </select>
                    </label>
                    <div className="setting-row">
                      <div>
                        <strong>Install GridSense</strong>
                        <p>
                          {cacheReady
                            ? "App shell cached for offline use."
                            : "Offline readiness is not confirmed yet."}
                        </p>
                      </div>
                      <button
                        className="button secondary"
                        onClick={async () => {
                          if (install) {
                            await install.prompt();
                            await install.userChoice;
                            setInstall(null);
                          } else
                            setNotice(
                              "Use your browser menu to install or Add to Home Screen. On iPhone, use Safari’s Share menu. Installation availability depends on browser support and HTTPS.",
                            );
                        }}
                      >
                        Install
                      </button>
                    </div>
                    <p className="form-help">
                      Initial access needs a download. Core planning works
                      offline once cached. Closed-app scheduled alerts are not
                      guaranteed.
                    </p>
                  </Card>
                  <Card>
                    <h2>Household workspace</h2>
                    <p>
                      {data.name} ·{" "}
                      {data.kind === "balance"
                        ? "Remaining kWh"
                        : "Cumulative import kWh"}{" "}
                      · {data.readings.length} observations
                    </p>
                    <button
                      className="button secondary"
                      disabled={busy || loading}
                      onClick={switchMode}
                    >
                      <Flame size={17} />
                      {demo
                        ? "Return to personal workspace"
                        : "Explore synthetic demo"}
                    </button>
                    {demo && (
                      <button
                        className="text-button"
                        onClick={() => {
                          setData(demoLedger(Date.now() - 60000));
                          setNotice(
                            "Synthetic demo reset. Personal records are untouched.",
                          );
                        }}
                      >
                        Reset demo
                      </button>
                    )}
                  </Card>
                  <Card className="danger-card">
                    <h2>Clear this workspace</h2>
                    <p>
                      Export a backup first. This deletes{" "}
                      {demo
                        ? "temporary synthetic demo"
                        : "personal locally stored"}{" "}
                      records and starts a new meter history.
                    </p>
                    <button
                      className="button danger-button"
                      disabled={busy}
                      onClick={async () => {
                        if (
                          !confirm(
                            `Delete all ${demo ? "demo" : "personal"} records in this browser? This cannot be undone without a backup.`,
                          )
                        )
                          return;
                        if (demo) {
                          const d = emptyLedger();
                          d.synthetic = true;
                          setData(d);
                        } else {
                          try {
                            await repository.clear();
                            const d = emptyLedger();
                            setData(d);
                            setPersonal(d);
                            setStorageFailed(false);
                            setRecoveries([]);
                            setNotice(
                              "Personal workspace and local recovery checkpoints cleared.",
                            );
                          } catch {
                            setError(
                              "Deletion failed. Existing data has not been confirmed deleted.",
                            );
                          }
                        }
                      }}
                    >
                      Delete local {demo ? "demo" : "personal"} data
                    </button>
                  </Card>
                  <Card className="privacy-card">
                    <h2>A simple privacy promise</h2>
                    <p>
                      <a className="text-button" href="/privacy.html">
                        Read the privacy and pilot notice
                      </a>
                    </p>
                    <p>
                      No meter numbers, addresses, GPS or photos are required.
                      This version has no external analytics, advertising or AI
                      API. Your household records are not sent to an application
                      server. A future static hosting provider will still
                      receive ordinary web request metadata. Anyone with access
                      to this unlocked browser may be able to view local
                      records.
                    </p>
                  </Card>
                </div>
              )}
            </>
          )}
          <footer>
            <span>
              <Zap size={14} />
              Know your power. Control your spending.
            </span>
            <span>
              Built for everyday Nigerian households{" "}
              <span className="footer-dot">·</span> Local-first
            </span>
          </footer>
        </main>
      </div>
      <nav className="mobile-nav" aria-label="Quick navigation" inert={more}>
        {[pages[0], pages[1], pages[3], pages[5]].map((p) => (
          <button
            key={p.id}
            className={page === p.id ? "active" : ""}
            aria-current={page === p.id ? "page" : undefined}
            onClick={() => navigate(p.id)}
          >
            <Icon icon={p.icon} />
            <span>
              {p.id === "appliances"
                ? "Lab"
                : p.id === "readings"
                  ? "Readings"
                  : p.id === "forecast"
                    ? "Forecast"
                    : "Home"}
            </span>
          </button>
        ))}
        <button
          ref={moreButton}
          className={more ? "active" : ""}
          onClick={() => setMore(!more)}
          aria-expanded={more}
        >
          <Menu size={20} />
          <span>More</span>
        </button>
      </nav>
      <dialog
        ref={formDialog}
        aria-labelledby="entry-title"
        onCancel={() => setModal(null)}
        onClose={() => {
          if (modal) setModal(null);
        }}
        className="form-dialog"
      >
        <div className="modal-heading">
          <div>
            <span className="form-context">
              {demo
                ? "Synthetic demo | changes are temporary"
                : "Private workspace | saved on this device"}
            </span>
            <h2 id="entry-title">
              {modal?.type === "reading"
                ? modal.record
                  ? "Edit reading"
                  : "Add meter reading"
                : modal?.type === "recharge"
                  ? "Record recharge"
                  : modal?.type === "scenario"
                    ? modal.record
                      ? "Edit appliance scenario"
                      : "Create an appliance scenario"
                    : modal?.type === "backup"
                      ? "Review backup restore"
                      : modal?.type === "meter"
                        ? "Start a new meter segment"
                        : "Meet your meter"}
            </h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close form"
            onClick={() => setModal(null)}
          >
            <X size={20} />
          </button>
        </div>
        {modal?.type === "backup" ? (
          <>
            <p>
              Restore <strong>{modal.data.name}</strong> with{" "}
              {modal.data.readings.length} readings,{" "}
              {modal.data.recharges.length} recharges and{" "}
              {modal.data.scenarios.length} scenarios.
            </p>
            <div className="info-note">
              Replace mode: current {demo ? "demo" : "personal"} records will be
              replaced, not merged. Export your current data before proceeding.
              Duplicate event IDs and invalid records have been checked.
            </div>
            {error && (
              <div role="alert" className="alert error">
                {error}
              </div>
            )}
            <p>
              Includes {modal.data.archives.length} archived meters and{" "}
              {modal.data.snapshots.length} original forecast snapshots. A local
              recovery checkpoint of the previous personal workspace is kept if
              this succeeds.
            </p>
            <div className="settings-actions">
              <button className="button secondary" onClick={backup}>
                Export current backup
              </button>
              <button
                className="button primary"
                disabled={busy}
                onClick={async () => {
                  if (
                    confirm("Replace the current workspace with this backup?")
                  ) {
                    if (
                      await save(modal.data, "Backup restored on this device.")
                    )
                      setModal(null);
                  }
                }}
              >
                Confirm replacement
              </button>
            </div>
          </>
        ) : (
          <form
            onSubmit={submit}
            key={
              modal
                ? `${modal.type}-${"record" in modal ? (modal.record?.id ?? "new") : "new"}`
                : "none"
            }
          >
            {modal?.type === "meter" && (
              <>
                <p>
                  Your current readings and recharge records will be archived,
                  not deleted. Forecasts will not cross this change.
                </p>
                <label>
                  New segment name
                  <input
                    name="meterName"
                    required
                    maxLength={80}
                    placeholder="Replacement meter"
                  />
                </label>
                <label>
                  Reason
                  <select name="reason">
                    <option value="replacement">Meter replacement</option>
                    <option value="reset">Register reset</option>
                  </select>
                </label>
                <label>
                  Replacement / reset time (WAT)
                  <input
                    name="started"
                    type="datetime-local"
                    required
                    defaultValue={localTime()}
                  />
                </label>
                <label>
                  New display type
                  <select name="kind">
                    <option value="balance">Remaining prepaid kWh</option>
                    <option value="cumulative">Cumulative import kWh</option>
                  </select>
                </label>
                <label className="check-field">
                  <input type="checkbox" required />I understand that any
                  unapplied token must be resolved before starting a new meter.
                </label>
              </>
            )}
            {modal?.type === "setup" && (
              <>
                <div className="setup-progress" aria-label="Step 1 of 2">
                  <span className="current-step">Meter details</span>
                  <ChevronRight size={15} />
                  <span>First reading</span>
                </div>
                <p>
                  Two quick steps. Tell us which display you use, then add its
                  kWh value. No meter number or address needed.
                </p>
                <label>
                  Household nickname (optional)
                  <input
                    name="name"
                    maxLength={80}
                    placeholder="My household"
                  />
                </label>
                <label>
                  What does this display show?
                  <select name="kind">
                    <option value="balance">
                      Remaining prepaid units (kWh)
                    </option>
                    <option value="cumulative">
                      Cumulative imported energy (kWh)
                    </option>
                  </select>
                </label>
                <p className="form-help">
                  Cumulative readings support consumption insights, but cannot
                  establish your remaining credit for depletion forecasts.
                </p>
                <label className="check-field">
                  <input type="checkbox" required />I have checked that my
                  display uses kWh.
                </label>
              </>
            )}
            {modal?.type === "reading" && (
              <>
                {data.readings.length === 0 && (
                  <div className="setup-progress" aria-label="Step 2 of 2">
                    <span>Meter details</span>
                    <ChevronRight size={15} />
                    <span className="current-step">First reading</span>
                  </div>
                )}
                <p className="reading-intro">
                  Enter the{" "}
                  {data.kind === "balance"
                    ? "remaining units"
                    : "cumulative import register"}{" "}
                  shown on the same meter display each time.
                </p>
                <label>
                  {data.kind === "balance"
                    ? "Remaining balance"
                    : "Import register"}{" "}
                  (kWh)
                  <input
                    name="units"
                    ref={readingInput}
                    autoFocus
                    required
                    inputMode="decimal"
                    className="reading-value-input"
                    aria-describedby="reading-value-help"
                    placeholder="e.g. 14.42"
                    defaultValue={
                      modal.record ? kwh(modal.record.milliKwh) : ""
                    }
                  />
                </label>
                <p id="reading-value-help" className="field-hint">
                  Copy every digit, including the decimal point. Enter kWh, not
                  the token number.
                </p>
                <label>
                  Observed date and time (WAT)
                  <input
                    name="at"
                    required
                    type="datetime-local"
                    defaultValue={localTime(modal.record?.at)}
                  />
                  <span className="field-hint">
                    West Africa Time. Change this if you checked the meter
                    earlier.
                  </span>
                </label>
                <MeterScan
                  onCandidate={(value) => {
                    if (readingInput.current)
                      readingInput.current.value = value;
                    setOcrValue(value);
                  }}
                />
                {ocrValue && (
                  <label className="check-field">
                    <input type="checkbox" name="ocrConfirmed" required />I
                    compared the candidate, decimal point, kWh unit and display
                    type with my meter and corrected any error.
                  </label>
                )}
                <details
                  className="reading-options"
                  open={!!modal.record?.note}
                >
                  <summary>Note or unusual reading</summary>
                  <label>
                    Note (optional)
                    <input
                      name="note"
                      maxLength={500}
                      placeholder="Something changed at home?"
                      defaultValue={modal.record?.note ?? ""}
                    />
                  </label>
                  <label className="check-field">
                    <input name="review" type="checkbox" />
                    Save for review even if this creates an inconsistent
                    interval. Affected forecasts will be suppressed.
                  </label>
                  <p className="form-help">
                    For a meter reset or replacement, archive the current
                    segment in Data & settings. Recharge and observation times
                    must be distinct to establish event order.
                  </p>
                </details>
              </>
            )}
            {modal?.type === "recharge" && (
              <>
                <p>
                  A token purchase affects spending. Its application to the
                  meter affects unit calculations.
                </p>
                <div className="form-columns">
                  <label>
                    Credited units (kWh)
                    <input
                      name="units"
                      required
                      inputMode="decimal"
                      defaultValue={
                        modal.record ? kwh(modal.record.milliKwh) : ""
                      }
                    />
                  </label>
                  <label>
                    Gross paid (NGN, optional)
                    <input
                      name="amount"
                      inputMode="decimal"
                      defaultValue={
                        modal.record?.kobo == null
                          ? ""
                          : modal.record.kobo / 100
                      }
                    />
                  </label>
                </div>
                <label>
                  Purchased date and time (WAT)
                  <input
                    name="purchased"
                    type="datetime-local"
                    required
                    defaultValue={localTime(modal.record?.purchasedAt)}
                  />
                </label>
                <label className="check-field">
                  <input
                    name="applied"
                    type="checkbox"
                    defaultChecked={!!modal.record?.appliedAt}
                  />
                  These units have been applied to the meter.
                </label>
                <label>
                  Applied date and time (WAT)
                  <input
                    name="appliedAt"
                    type="datetime-local"
                    defaultValue={localTime(
                      modal.record?.appliedAt ?? undefined,
                    )}
                  />
                </label>
                <p className="form-help">
                  Application time is used only when the checkbox is checked.
                  Return to edit when an unapplied token reaches your meter.
                </p>
              </>
            )}
            {modal?.type === "scenario" && (
              <>
                <p>
                  Use editable assumptions. We cannot measure individual
                  appliances from meter balances.
                </p>
                <label>
                  Appliance name
                  <input
                    name="name"
                    maxLength={80}
                    required
                    placeholder="Standing fan"
                    defaultValue={modal.record?.name}
                  />
                </label>
                <div className="form-columns">
                  <label>
                    Power (watts)
                    <input
                      name="watts"
                      type="number"
                      min="0"
                      max="100000"
                      step="any"
                      required
                      placeholder="70"
                      defaultValue={modal.record?.watts}
                    />
                  </label>
                  <label>
                    Duty factor (0–1)
                    <input
                      name="duty"
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      required
                      defaultValue={modal.record?.duty ?? 1}
                    />
                  </label>
                  <label>
                    Current hours / day
                    <input
                      name="hours"
                      type="number"
                      min="0"
                      max="24"
                      step="any"
                      required
                      placeholder="10"
                      defaultValue={modal.record?.hours}
                    />
                  </label>
                  <label>
                    Proposed hours / day
                    <input
                      name="proposedHours"
                      type="number"
                      min="0"
                      max="24"
                      step="any"
                      required
                      placeholder="8"
                      defaultValue={modal.record?.proposedHours}
                    />
                  </label>
                </div>
                <p className="form-help">
                  Duty factor is the fraction of operating time drawing the
                  stated power. Results use 30 days. Nameplate watts and duty
                  factors are estimates, not measured consumption.
                </p>
              </>
            )}
            {error && (
              <div role="alert" className="alert error">
                {error}
              </div>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="button primary" disabled={busy}>
                {busy
                  ? "Saving…"
                  : modal?.type === "setup"
                    ? "Continue to first reading"
                    : "Save on this device"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
