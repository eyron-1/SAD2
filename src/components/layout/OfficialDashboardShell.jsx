import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import SystemLogo from "../ui/SystemLogo";

export function OfficialDashboardHero({
  portalLabel,
  role,
  fullName,
  barangayName,
  date,
  logoUrl,
  actionTo,
  actionLabel,
  logoLabel,
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-civic-navy via-[#153a59] to-civic-slate p-5 text-white shadow-lg sm:p-8">
      <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/5" />
      <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-civic-emerald/20 blur-3xl" />
      <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div className="max-w-2xl">
          <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-300" />
            <span className="truncate">{portalLabel}</span>
            <span className="text-white/40">/</span>
            <span className="truncate">{role}</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Welcome back{fullName ? `, ${fullName}` : ""}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-blue-100/80">
            <span className="font-medium text-white">{barangayName || "Barangay"}</span>
            <span aria-hidden="true">·</span>
            <span>{date}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {actionTo && (
            <Link
              to={actionTo}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-civic-navy shadow-sm transition hover:bg-blue-50"
            >
              {actionLabel}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/25 bg-white p-1.5 shadow-sm">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={logoLabel || `${barangayName || "Barangay"} logo`}
                className="h-full w-full rounded-xl object-contain"
              />
            ) : (
              <SystemLogo className="h-full w-full rounded-xl object-contain" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function DashboardSectionHeading({ title, description, trailing }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-civic-navy">{title}</h2>
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      </div>
      {trailing && (
        <span className="hidden text-xs font-medium text-slate-400 sm:block">
          {trailing}
        </span>
      )}
    </div>
  );
}

export function DashboardOutlookPanel({
  eyebrow,
  title,
  icon: Icon,
  status,
  statusTone,
  stats,
  description,
  descriptionTone = "text-slate-500",
}) {
  return (
    <section
      className={`rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${
        statusTone === "rose"
          ? "border-rose-200"
          : statusTone === "amber"
            ? "border-amber-200"
            : "border-slate-200/80"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
            {eyebrow}
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-lg font-bold text-civic-navy">
            <Icon className="h-5 w-5 text-civic-emerald" />
            {title}
          </h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            statusTone === "rose"
              ? "bg-rose-50 text-rose-700"
              : statusTone === "amber"
                ? "bg-amber-50 text-amber-800"
                : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {status}
        </span>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, valueTone = "text-civic-navy" }) => (
          <div key={label} className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className={`mt-1 break-words text-xl font-bold ${valueTone}`}>
              {value}
            </p>
          </div>
        ))}
      </div>
      <p className={`mt-4 text-sm leading-relaxed ${descriptionTone}`}>
        {description}
      </p>
    </section>
  );
}

export function DashboardMetricCard({
  to,
  label,
  value,
  detail,
  icon: Icon,
  tone,
  progress,
  loading = false,
}) {
  return (
    <Link
      to={to}
      className="group min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-civic-emerald/40 hover:shadow-card-hover focus-visible:outline-offset-4"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 pt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-2 break-words text-[clamp(1.05rem,1.4vw,1.35rem)] font-bold tracking-tight text-civic-navy">
        {loading ? "Loading…" : value}
      </p>
      {progress !== undefined && (
        <div
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={`${label}: ${progress}%`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="h-full rounded-full bg-amber-500" style={{ width: `${progress}%` }} />
        </div>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500">{detail}</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-civic-emerald" />
      </div>
    </Link>
  );
}

export function DashboardQuickAction({ to, label, description, icon: Icon, tone = "bg-emerald-50 text-civic-emerald" }) {
  return (
    <Link
      to={to}
      className="group flex min-h-[5.5rem] min-w-0 items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-civic-emerald/40 hover:shadow-card-hover"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-800">{label}</span>
        <span className="mt-1 block text-xs leading-relaxed text-slate-500">{description}</span>
      </span>
      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-civic-emerald" />
    </Link>
  );
}
