export function ManagementPageHeader({
  title,
  description,
  icon: Icon,
  children,
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-civic-emerald/10 text-civic-emerald">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight text-civic-navy sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        </div>
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">{children}</div>}
    </div>
  );
}

export function ManagementStatCard({
  label,
  value,
  icon: Icon,
  tone = "bg-emerald-50 text-emerald-700",
  valueTone = "text-civic-navy",
  detail,
}) {
  return (
    <div className="card flex min-h-24 min-w-0 items-center gap-3 p-4">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase leading-snug tracking-wider text-slate-500">
          {label}
        </p>
        <p className={`mt-1 break-words text-xl font-bold leading-tight sm:text-2xl ${valueTone}`}>
          {value}
        </p>
        {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
      </div>
    </div>
  );
}
