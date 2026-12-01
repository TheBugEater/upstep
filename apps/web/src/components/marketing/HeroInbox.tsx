/** Static product shot for the landing hero: the support inbox mid-handoff. */
export function HeroInbox() {
  return (
    <div className="rounded-[22px] border border-line bg-surface p-2.5">
      <div
        role="img"
        aria-label="Upstep inbox: an AI reply with a cited source, a teammate taking over, and a linked private ticket"
        className="flex min-h-[520px] overflow-hidden rounded-[14px] border border-line bg-card text-left shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)]"
      >
        <div className="hidden w-[212px] shrink-0 flex-col gap-1 border-r border-line bg-surface px-3.5 py-4 text-[13px] lg:flex">
          <div className="flex items-center gap-2 px-2 pb-4 font-semibold text-ink">
            <span className="grid h-[22px] w-[22px] place-items-center rounded-md bg-primary text-[11px] text-primary-fg">A</span>
            Acme Analytics
          </div>
          <div className="flex justify-between rounded-lg border border-line bg-card px-2.5 py-2 font-semibold text-ink">
            Inbox<span className="rounded-full bg-clay px-[7px] py-px text-[11px] text-clay-fg">3</span>
          </div>
          {["Tickets", "Agent", "Feedback board", "Roadmap"].map((item) => (
            <div key={item} className="px-2.5 py-2 text-muted">{item}</div>
          ))}
        </div>

        <div className="hidden w-[264px] shrink-0 flex-col border-r border-line text-[13px] md:flex">
          <div className="px-[18px] pb-3 pt-[18px] text-sm font-semibold text-ink">Needs you</div>
          <Row name="Maya Chen" time="2m" text="CSV export stalls on large reports" active />
          <Row name="Jonas Weber" time="18m" text="Refund on an annual plan" />
          <Row name="Priya Nair" time="1h" text="Resolved by agent · billing date" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-line px-6 py-4 text-[13px]">
            <span className="text-sm font-semibold text-ink">Maya Chen</span>
            <span className="font-medium text-success">● Alex is replying</span>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-6 text-sm leading-relaxed">
            <p className="max-w-[78%] self-start rounded-[14px_14px_14px_4px] bg-raised px-3.5 py-3 text-ink">My export has been stuck at 90% for ten minutes.</p>
            <p className="self-end rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">● Looked up account · Pro, 8 seats</p>
            <div className="max-w-[78%] self-end">
              <p className="rounded-[14px_14px_4px_14px] bg-primary px-3.5 py-3 text-primary-fg">Large exports can time out. Try a date range under 12 months, then export again.</p>
              <p className="mt-2 text-right text-xs text-faint">Agent · <span className="font-medium text-clay">Source: Exporting reports</span></p>
            </div>
            <p className="self-center rounded-full border border-line px-3 py-1 text-xs text-faint">Alex took over the conversation</p>
            <p className="max-w-[78%] self-end rounded-[14px_14px_4px_14px] bg-primary px-3.5 py-3 text-primary-fg">Thanks Maya. I’m reproducing this now and will follow up today.</p>
          </div>
          <div className="mx-6 mb-6 flex items-center justify-between rounded-xl border border-line px-3.5 py-3 text-[13px] text-faint">
            Reply to Maya…
            <span className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-ink">Send</span>
          </div>
        </div>

        <div className="hidden w-[250px] shrink-0 flex-col gap-6 border-l border-line bg-surface p-5 text-[13px] xl:flex">
          <div>
            <p className="mb-2.5 font-semibold text-ink">Private ticket</p>
            <div className="rounded-[10px] border border-line bg-card p-3">
              <p className="font-mono text-[11px] text-clay">UP-1042</p>
              <p className="mt-1 font-medium text-ink">Investigate stalled CSV export</p>
              <p className="mt-2 text-xs text-muted">Assigned to Alex · High</p>
            </div>
          </div>
          <div>
            <p className="mb-2.5 font-semibold text-ink">Related request</p>
            <div className="flex items-center gap-3 rounded-[10px] border border-line bg-card p-3">
              <span className="rounded-lg border border-line px-2 py-1 text-center font-semibold leading-tight text-ink">▲<br />42</span>
              <span className="font-medium text-ink">Export reports as PDF</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ name, time, text, active = false }: { name: string; time: string; text: string; active?: boolean }) {
  return (
    <div className={`border-l-2 px-[18px] py-3.5 ${active ? "border-ink bg-raised" : "border-transparent border-t-line"}`}>
      <div className="flex justify-between font-semibold text-ink">{name}<span className={`text-xs font-normal ${active ? "text-clay" : "text-faint"}`}>{time}</span></div>
      <p className="mt-1 text-muted">{text}</p>
    </div>
  );
}
