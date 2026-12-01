import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { getPlan, formatLimit, isUnlimited } from "@/lib/plans";
import { createProjectWithDefaults } from "@/lib/projects";

const DAY = 24 * 60 * 60_000;
const DAY_LABEL = new Intl.DateTimeFormat("en", { weekday: "short" });

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ newProject?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  // Visitors who typed an app name into the landing page CTA land here right
  // after their first OAuth sign-in. Turn that into their first project so
  // signing up feels like a continuation, not a fresh start. Guarded to
  // first-time accounts only so reloading this URL can't spawn duplicates.
  const { newProject } = await searchParams;
  if (newProject?.trim()) {
    const existingCount = await db.project.count({ where: { ownerId: userId } });
    if (existingCount === 0) {
      const project = await createProjectWithDefaults(newProject.trim().slice(0, 80), userId);
      redirect(`/dashboard/projects/${project.id}`);
    }
    redirect("/dashboard");
  }

  const [projects, user] = await Promise.all([
    db.project.findMany({
      where: { OR: [{ ownerId: userId }, { members: { some: { userId } } }] },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        ownerId: true,
        updatedAt: true,
        supportConfig: { select: { enabled: true, crawlGeneration: true } },
        _count: { select: { feedback: true } },
      },
    }),
    db.user.findUnique({ where: { id: userId }, select: { name: true, plan: true } }),
  ]);

  const plan = getPlan(user?.plan);
  const ownedCount = projects.filter((p) => p.ownerId === userId).length;
  const atProjectLimit = ownedCount >= plan.projectLimit;
  const firstName = user?.name?.trim().split(/\s+/)[0];

  if (projects.length === 0) {
    return (
      <Page>
        <Header title={firstName ? `Welcome, ${firstName}` : "Welcome to Upstep"} subtitle="Create a project to put your support agent to work." />
        <EmptyState />
      </Page>
    );
  }

  const ids = projects.map((p) => p.id);
  const now = Date.now();
  const since = new Date(now - 7 * DAY);
  const before = new Date(now - 14 * DAY);
  const inProjects = { projectId: { in: ids } };

  const [recent, previousCount, waiting, openTickets, gaps, requests, connectors, knowledge] = await Promise.all([
    db.supportConversation.findMany({
      where: { ...inProjects, createdAt: { gte: since } },
      select: { createdAt: true, state: true, _count: { select: { messages: { where: { role: "AGENT" } } } } },
    }),
    db.supportConversation.count({ where: { ...inProjects, createdAt: { gte: before, lt: since } } }),
    db.supportConversation.findMany({
      where: { ...inProjects, state: "WAITING" },
      orderBy: { updatedAt: "asc" },
      take: 5,
      select: {
        id: true,
        projectId: true,
        updatedAt: true,
        customer: { select: { name: true, email: true } },
        project: { select: { name: true } },
        messages: { where: { role: "CUSTOMER" }, orderBy: { createdAt: "desc" }, take: 1, select: { content: true } },
      },
    }),
    db.supportConversation.count({ where: { ...inProjects, ticketId: { not: null }, ticket: { status: { not: "DONE" } } } }),
    db.supportMessage.findMany({
      where: {
        role: "ASSISTANT",
        createdAt: { gte: new Date(now - 30 * DAY) },
        conversation: inProjects,
        metadata: { path: ["escalationReason"], equals: "unresolved" },
      },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { id: true, metadata: true, conversationId: true, conversation: { select: { projectId: true } } },
    }),
    db.feedback.findMany({
      where: { ...inProjects, status: { in: ["OPEN", "IN_PROGRESS"] } },
      orderBy: { upvotes: "desc" },
      take: 3,
      select: { id: true, title: true, upvotes: true, projectId: true },
    }),
    db.supportConnector.count({ where: { ...inProjects, enabled: true } }),
    Promise.all(
      projects
        .filter((p) => p.supportConfig)
        .map((p) => db.supportKnowledgePage.count({ where: { projectId: p.id, generation: p.supportConfig!.crawlGeneration } })),
    ),
  ]);

  const waitingCount = waiting.length === 5
    ? await db.supportConversation.count({ where: { ...inProjects, state: "WAITING" } })
    : waiting.length;
  const total = recent.length;
  const byAgent = recent.filter((c) => c._count.messages === 0 && c.state !== "WAITING").length;
  const resolvedPct = total ? Math.round((byAgent / total) * 100) : null;
  const change = previousCount ? Math.round(((total - previousCount) / previousCount) * 100) : null;
  const pagesLearned = knowledge.reduce((sum, n) => sum + n, 0);
  const liveAgents = projects.filter((p) => p.supportConfig?.enabled).length;

  const days = Array.from({ length: 7 }, (_, i) => {
    const start = new Date(now - (6 - i) * DAY);
    start.setHours(0, 0, 0, 0);
    const end = start.getTime() + DAY;
    const inDay = recent.filter((c) => c.createdAt.getTime() >= start.getTime() && c.createdAt.getTime() < end);
    const team = inDay.filter((c) => c._count.messages > 0 || c.state === "WAITING").length;
    return { label: DAY_LABEL.format(start), agent: inDay.length - team, team };
  });
  const peak = Math.max(1, ...days.map((d) => d.agent + d.team));

  const gapItems = gaps.flatMap((m) => {
    const summary = (m.metadata as { issueSummary?: unknown } | null)?.issueSummary;
    return typeof summary === "string" && summary.trim()
      ? [{ id: m.id, summary: summary.trim(), href: `/dashboard/projects/${m.conversation.projectId}?tab=support&view=knowledge` }]
      : [];
  });
  const inboxHref = `/dashboard/projects/${waiting[0]?.projectId ?? projects[0]!.id}?tab=support`;

  return (
    <Page>
      <Header
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        subtitle={summaryLine(total, byAgent, waitingCount)}
        actions={
          <>
            <span className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-3.5 text-[13px] font-medium text-ink">
              <span className={`h-2 w-2 rounded-full ${liveAgents ? "bg-success" : "bg-line-strong"}`} />
              {liveAgents ? `Agent live${projects.length > 1 ? ` in ${liveAgents} of ${projects.length}` : ""}` : "Agent off"}
            </span>
            <Link href={inboxHref} className="inline-flex h-10 items-center rounded-full bg-primary px-[18px] text-sm font-semibold text-primary-fg transition hover:bg-primary/85">Open inbox</Link>
          </>
        }
      />

      <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-[18px] border border-line bg-card lg:grid-cols-4">
        <Metric label="Conversations" value={total.toLocaleString()} detail={change === null ? "Last 7 days" : `${change >= 0 ? "+" : ""}${change}% vs last week`} positive={change !== null && change >= 0} />
        <Metric label="Resolved by agent" value={resolvedPct === null ? "–" : `${resolvedPct}%`} detail={`${byAgent} without a teammate`} className="border-l" />
        <Metric label="Waiting for your team" value={waitingCount.toLocaleString()} detail={waitingCount ? "Oldest first below" : "All caught up"} attention={waitingCount > 0} className="border-t lg:border-l lg:border-t-0" />
        <Metric label="Open tickets" value={openTickets.toLocaleString()} detail="From support chats" className="border-l border-t lg:border-t-0" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card title="Waiting for your team" action={<Link href={inboxHref} className="text-[13px] font-semibold text-muted hover:text-ink">View all</Link>} flush>
          {waiting.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted">Nobody is waiting. Your agent is handling new conversations.</p>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {waiting.map((c) => {
                const who = c.customer.name || c.customer.email || "Visitor";
                const href = `/dashboard/projects/${c.projectId}?tab=support&conversation=${c.id}`;
                return (
                  <li key={c.id} className="flex items-start gap-4 px-6 py-[18px]">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-raised text-[13px] font-semibold text-ink">{initials(who)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <span className="truncate font-semibold text-ink">{who}{projects.length > 1 && <span className="font-normal text-faint"> · {c.project.name}</span>}</span>
                        <span className="shrink-0 text-xs font-semibold text-clay">Waiting {since_(c.updatedAt, now)}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{c.messages[0]?.content ?? "Asked for a person."}</p>
                    </div>
                    <Link href={href} className="inline-flex h-9 shrink-0 items-center rounded-full border border-line-strong px-3.5 text-[13px] font-semibold text-ink transition hover:bg-surface">Reply</Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <section aria-labelledby="agent-heading" className="flex flex-col gap-5 rounded-[18px] bg-ink p-6 text-canvas">
          <div className="flex items-center justify-between">
            <h2 id="agent-heading" className="text-lg font-semibold tracking-[-0.01em]">Your agent</h2>
            <Link href={`/dashboard/projects/${projects[0]!.id}?tab=support&view=knowledge`} className="text-[13px] font-semibold text-canvas/75 hover:text-canvas">Configure</Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <AgentStat label="Pages learned" value={pagesLearned.toLocaleString()} />
            <AgentStat label="Connectors" value={connectors.toLocaleString()} suffix="live" />
          </div>
          <div>
            <p className="text-sm font-semibold">Questions it couldn’t answer</p>
            {gapItems.length === 0 ? (
              <p className="mt-2 text-[13px] text-canvas/65">None in the last 30 days.</p>
            ) : (
              <ul className="mt-2.5 divide-y divide-canvas/15 border-t border-canvas/15">
                {gapItems.map((gap) => (
                  <li key={gap.id} className="flex items-center justify-between gap-3 py-3 text-[13px]">
                    <span className="line-clamp-1 text-canvas/85">{gap.summary}</span>
                    <Link href={gap.href} className="shrink-0 font-semibold text-[#FF9270] hover:underline dark:text-[#C9481F]">Add answer</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card
          title="Conversations this week"
          action={
            <div className="flex gap-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-ink" />Resolved by agent</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-[#FF9270]" />Handled by team</span>
            </div>
          }
        >
          <div role="img" aria-label={`Daily conversations: ${days.map((d) => `${d.label} ${d.agent} by agent, ${d.team} by team`).join("; ")}`}>
            <div className="mt-2 flex h-[180px] items-end gap-3.5 border-b border-line px-1">
              {days.map((d) => (
                <div key={d.label} className="flex h-full flex-1 flex-col justify-end gap-0.5">
                  {d.team > 0 && <div className="rounded-t bg-[#FF9270]" style={{ height: `${(d.team / peak) * 100}%` }} />}
                  {d.agent > 0 && <div className={`bg-ink ${d.team ? "" : "rounded-t"}`} style={{ height: `${(d.agent / peak) * 100}%` }} />}
                </div>
              ))}
            </div>
            <div className="flex gap-3.5 px-1 pt-2 text-xs text-faint">
              {days.map((d) => <span key={d.label} className="flex-1 text-center">{d.label}</span>)}
            </div>
          </div>
        </Card>

        <Card title="Top requests" action={<Link href={`/dashboard/projects/${requests[0]?.projectId ?? projects[0]!.id}?tab=feedback`} className="text-[13px] font-semibold text-muted hover:text-ink">Board</Link>}>
          {requests.length === 0 ? (
            <p className="text-sm text-muted">No open requests yet. When customers ask for something in chat, the agent offers to log it here.</p>
          ) : (
            <ul className="flex flex-col gap-2.5 text-sm">
              {requests.map((r) => (
                <li key={r.id}>
                  <Link href={`/dashboard/projects/${r.projectId}/tasks/${r.id}`} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:bg-surface">
                    <span className="min-w-[44px] rounded-lg border border-line-strong py-1 text-center text-[13px] font-semibold text-ink">▲ {r.upvotes}</span>
                    <span className="min-w-0 flex-1 truncate font-medium text-ink">{r.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <section aria-labelledby="projects-heading" className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <h2 id="projects-heading" className="text-lg font-semibold tracking-[-0.01em] text-ink">Projects</h2>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/billing" className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted hover:text-ink">{plan.name} · {ownedCount}{isUnlimited(plan.projectLimit) ? "" : `/${formatLimit(plan.projectLimit)}`}</Link>
            {atProjectLimit ? (
              <Link href="/dashboard/billing" className="inline-flex h-9 items-center rounded-full border border-line-strong px-3.5 text-[13px] font-semibold text-ink hover:bg-surface">Upgrade to add a project</Link>
            ) : (
              <Link href="/dashboard/projects/new" className="inline-flex h-9 items-center rounded-full border border-line-strong px-3.5 text-[13px] font-semibold text-ink hover:bg-surface">New project</Link>
            )}
          </div>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/dashboard/projects/${p.id}`} className="flex items-center gap-3 rounded-[14px] border border-line bg-card p-4 transition hover:border-line-strong">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-raised font-semibold text-ink">{p.name[0]?.toUpperCase() ?? "P"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{p.name}</span>
                  <span className="mt-0.5 block text-xs text-faint">{p.supportConfig?.enabled ? "Agent live" : "Agent off"} · {p._count.feedback} feedback</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

function summaryLine(total: number, byAgent: number, waiting: number) {
  const parts = [total ? `Your agent resolved ${byAgent} of ${total} conversations this week.` : "No conversations this week yet."];
  if (waiting) parts.push(`${waiting} ${waiting === 1 ? "customer is" : "customers are"} waiting for a person.`);
  return parts.join(" ");
}

function since_(date: Date, now: number) {
  const minutes = Math.max(1, Math.round((now - date.getTime()) / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours}h` : `${Math.round(hours / 24)}d`;
}

function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto min-h-screen max-w-[1320px] px-4 py-8 sm:px-8 lg:px-12 lg:py-10">{children}</div>;
}

function Header({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[2.5rem]">{title}</h1>
        <p className="mt-2 text-[15px] text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

function Metric({ label, value, detail, positive = false, attention = false, className = "" }: { label: string; value: string; detail: string; positive?: boolean; attention?: boolean; className?: string }) {
  return (
    <div className={`border-line px-5 py-5 sm:px-6 ${className}`}>
      <p className="text-[13px] text-muted">{label}</p>
      <p className={`mt-2 text-[2rem] font-semibold leading-none tracking-[-0.03em] ${attention ? "text-clay" : "text-ink"}`}>{value}</p>
      <p className={`mt-2 text-xs ${positive ? "text-success" : "text-faint"}`}>{detail}</p>
    </div>
  );
}

function Card({ title, action, children, flush = false }: { title: string; action?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <section className="min-w-0 rounded-[18px] border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pb-4 pt-5">
        <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {action}
      </div>
      <div className={flush ? "" : "px-6 pb-6"}>{children}</div>
    </section>
  );
}

function AgentStat({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="rounded-xl border border-canvas/15 bg-canvas/[0.06] p-3.5">
      <p className="text-xs text-canvas/65">{label}</p>
      <p className="mt-1.5 text-[22px] font-semibold">{value}{suffix && <span className="ml-1 text-[13px] font-medium text-canvas/55">{suffix}</span>}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-8 rounded-[22px] border border-dashed border-line-strong bg-surface px-6 py-20 text-center">
      <p className="text-lg font-semibold text-ink">Create your first project</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted">Connect your website, review what the agent learns, and add the widget to your product.</p>
      <Link href="/dashboard/projects/new" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-fg transition hover:bg-primary/85">Create a project</Link>
    </div>
  );
}
