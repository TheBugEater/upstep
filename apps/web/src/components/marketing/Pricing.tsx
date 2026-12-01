import Link from "next/link";
import { PLANS, PLAN_ORDER, formatPrice } from "@/lib/plans";
import { detectCurrency } from "@/lib/currency";
import { CheckoutButton } from "@/components/billing/CheckoutButton";
import { CurrencySwitcher } from "@/components/billing/CurrencySwitcher";

const BUTTON = "flex min-h-[46px] w-full items-center justify-center rounded-full text-[15px] font-semibold transition";

export async function Pricing({ heading = true, headingClassName = "" }: { heading?: boolean; headingClassName?: string }) {
  const currency = await detectCurrency();

  return (
    <section id="pricing" className="mx-auto max-w-[1200px] scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32">
      {heading && (
        <div className="mx-auto max-w-2xl text-center">
          <h2 className={`mx-auto max-w-[14ch] text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.04em] text-ink sm:text-[3.5rem] ${headingClassName}`}>
            Simple pricing. Or run it yourself.
          </h2>
          <p className="mx-auto mt-5 max-w-[520px] text-[17px] leading-relaxed text-muted">
            The support agent and inbox come with Pro and Business. Feedback boards are free on every plan.
          </p>
        </div>
      )}

      <div className="mt-10 flex justify-center">
        <CurrencySwitcher current={currency} />
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {PLAN_ORDER.map((id) => {
          const plan = PLANS[id];
          const popular = Boolean(plan.popular);
          return (
            <div
              key={id}
              className={`flex flex-col rounded-[22px] border p-8 sm:p-9 ${popular ? "border-ink bg-ink text-canvas" : "border-line bg-card text-ink"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className={`text-[22px] font-semibold tracking-[-0.02em] ${headingClassName}`}>{plan.name}</h3>
                {popular && <span className="rounded-full bg-[#FF7A50] px-2.5 py-1 text-xs font-semibold text-[#0a0a0a]">Most popular</span>}
              </div>
              <p className={`mt-1.5 text-sm ${popular ? "text-canvas/65" : "text-muted"}`}>{plan.tagline}</p>

              <p className={`mt-7 text-[52px] font-semibold leading-none tracking-[-0.03em] ${headingClassName}`}>
                {formatPrice(plan.id, currency)}
                <span className={`ml-1 text-base font-medium tracking-normal ${popular ? "text-canvas/65" : "text-faint"}`}>/month</span>
              </p>

              <ul className={`mt-7 space-y-3 text-sm ${popular ? "text-canvas/85" : "text-ink-soft"}`}>
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5">
                    <svg aria-hidden viewBox="0 0 16 16" className={`mt-0.5 h-4 w-4 shrink-0 ${popular ? "text-[#FF7A50] dark:text-[#C9481F]" : "text-clay"}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.5 3 3 6-7" /></svg>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                {plan.id === "FREE" ? (
                  <Link href="/login" className={`${BUTTON} border border-line-strong text-ink hover:bg-surface`}>Start free</Link>
                ) : (
                  <CheckoutButton
                    planId={plan.id as "PRO" | "BUSINESS"}
                    currency={currency}
                    label={popular ? `Start with ${plan.name}` : `Choose ${plan.name}`}
                    className={`${BUTTON} ${popular ? "bg-canvas text-ink hover:bg-canvas/90" : "border border-line-strong text-ink hover:bg-surface"}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-line px-8 py-7 sm:px-9">
        <p className="text-[15px] text-muted">
          <span className={`mr-3 text-xl font-semibold text-ink ${headingClassName}`}>Self-hosted</span>
          Every feature, no limits, on your own server. Free forever.
        </p>
        <a href="https://github.com/TheBugEater/upstep#self-host-in-two-minutes" className="border-b border-ink pb-0.5 text-[15px] font-semibold text-ink hover:border-clay hover:text-clay">
          View self-hosting docs
        </a>
      </div>

      <p className="mt-10 text-center text-xs text-faint">
        Prices shown in {currency}. Charged in your local currency at checkout. Need something custom?{" "}
        <a href="mailto:hello@upstep.dev" className="text-clay hover:underline">Talk to us</a>.
      </p>
    </section>
  );
}
