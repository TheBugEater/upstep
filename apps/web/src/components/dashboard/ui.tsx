import type { ReactNode } from "react";

/** Shared Mono building blocks for dashboard settings-style screens. */

export const btn = {
  primary:
    "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-fg transition hover:bg-primary/85 disabled:opacity-40",
  secondary:
    "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line-strong bg-card px-4 text-[13px] font-semibold text-ink transition hover:bg-surface disabled:opacity-40",
  ghost:
    "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted transition hover:bg-raised hover:text-ink disabled:opacity-40",
  danger:
    "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-danger px-4 text-[13px] font-semibold text-white transition hover:bg-danger/85 disabled:opacity-50",
};

export const field =
  "h-10 w-full rounded-full border border-line-strong bg-card px-4 text-sm text-ink outline-none transition placeholder:text-faint focus:border-ink disabled:opacity-60";
export const area =
  "w-full rounded-[14px] border border-line-strong bg-card px-4 py-3 text-sm leading-6 text-ink outline-none transition placeholder:text-faint focus:border-ink";

/** Left: what the setting is. Right: the controls. Stacks on small screens. */
export function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-heading` : undefined} className="grid scroll-mt-6 gap-5 border-t border-line py-8 first:border-t-0 first:pt-2 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-12">
      <div>
        <h2 id={id ? `${id}-heading` : undefined} className="text-base font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {description && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function Panel({ children, className = "", flush = false }: { children: ReactNode; className?: string; flush?: boolean }) {
  return <div className={`rounded-[18px] border border-line bg-card ${flush ? "" : "p-5 sm:p-6"} ${className}`}>{children}</div>;
}

export function Notice({ tone = "neutral", children }: { tone?: "neutral" | "warning" | "danger" | "success"; children: ReactNode }) {
  const tones = {
    neutral: "border-line bg-surface text-muted",
    warning: "border-warning/30 bg-warning/10 text-ink",
    danger: "border-danger/25 bg-danger/10 text-danger",
    success: "border-success/30 bg-success/10 text-ink",
  };
  return <div className={`rounded-[14px] border px-4 py-3 text-[13px] leading-relaxed ${tones[tone]}`}>{children}</div>;
}

export function Switch({
  on,
  onChange,
  disabled,
  labelledBy,
  label,
}: {
  on: boolean;
  onChange: () => void;
  disabled?: boolean;
  labelledBy?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors disabled:opacity-50 ${on ? "border-primary bg-primary" : "border-line-strong bg-raised"}`}
    >
      <span className={`absolute top-0.5 h-[18px] w-[18px] rounded-full transition-transform ${on ? "translate-x-[22px] bg-primary-fg" : "translate-x-0.5 bg-faint"}`} />
    </button>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "accent" }) {
  const tones = {
    neutral: "border-line-strong text-muted",
    success: "border-success/30 text-success",
    warning: "border-warning/30 text-warning",
    accent: "border-clay/30 text-clay",
  };
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border bg-card px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}
