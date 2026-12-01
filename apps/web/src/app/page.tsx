import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { CodeShowcase } from "@/components/marketing/CodeShowcase";
import { Footer } from "@/components/marketing/Footer";
import { HeroInbox } from "@/components/marketing/HeroInbox";
import { Nav } from "@/components/marketing/Nav";
import { Pricing } from "@/components/marketing/Pricing";
import { getPrice, PLAN_ORDER, PLANS } from "@/lib/plans";

const TITLE = "AI Support Agent, Live Chat & In-App Feedback";
const DESCRIPTION =
  "Open-source AI support agent for SaaS. Answers from your docs and your own API, hands off to your team in a shared inbox, and turns conversations into feedback and roadmaps.";

const body = Inter({ subsets: ["latin"], display: "swap" });
const display = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Upstep` },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: `${TITLE} | Upstep`, description: DESCRIPTION, url: "/" },
};

const SOFTWARE_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Upstep",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web, iOS, Android",
  url: "https://upstep.dev",
  description: DESCRIPTION,
  license: "https://www.gnu.org/licenses/agpl-3.0.html",
  codeRepository: "https://github.com/TheBugEater/upstep",
  offers: PLAN_ORDER.map((plan) => ({
    "@type": "Offer",
    name: PLANS[plan].name,
    price: getPrice(plan, "USD"),
    priceCurrency: "USD",
  })),
  featureList: [
    "AI support agent trained on your website",
    "Connector lookups against your own API",
    "Live chat with a shared support inbox and private tickets",
    "Embeddable feedback widget and voting",
    "Kanban triage boards and public roadmaps",
    "React, React Native and Flutter SDKs",
    "Built-in MCP server",
  ],
};

const FACTS = [
  ["Open source", "AGPL-3.0, on GitHub"],
  ["Self-hostable", "One Docker Compose file"],
  ["Native SDKs", "Web, React Native, Flutter"],
  ["MCP built in", "Claude Code, Codex, Cursor"],
] as const;

const INBOX_POINTS = [
  ["One shared inbox", "History, assignments and private notes for every conversation."],
  ["Team-only mode when you want it", "Turn the AI off and the widget collects the issue and contact details for your team."],
  ["Private tickets for follow-up", "Unresolved chats become tickets your team can track. They never reach the public roadmap."],
] as const;

const FAQS = [
  {
    question: "Which plans include the support agent?",
    answer: "Pro and Business include the AI agent, live chat, the shared inbox and private tickets. Free includes in-app feedback and voting. Self-hosted installs get everything.",
  },
  {
    question: "Can my team handle support without the AI?",
    answer: "Yes. Team-only routing collects the customer’s issue and contact details for your team.",
  },
  {
    question: "What does the agent learn from?",
    answer: "Public pages from the website you connect, plus the business details you review and confirm. With connectors, it can also look up the signed-in customer’s data in your own API.",
  },
  {
    question: "Will support chats appear on my public roadmap?",
    answer: "No. Conversations and their tickets stay private. The roadmap shows only what you choose to share.",
  },
  {
    question: "Where can I embed the widget?",
    answer: "Any website via the script tag or the JavaScript and React SDKs, and inside mobile apps with React Native and Flutter.",
  },
];

const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const H2 = `${display.className} text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[3.5rem]`;
const PILL = "inline-flex min-h-[46px] items-center justify-center rounded-full px-[22px] text-[15px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay";

export default function HomePage() {
  return (
    <div className={`${body.className} min-h-screen bg-canvas text-ink antialiased`}>
      <JsonLd data={SOFTWARE_LD} />
      <Nav />
      <main>
        <Hero />
        <Facts />
        <Agent />
        <Inbox />
        <Feedback />
        <Developers />
        <Pricing headingClassName={display.className} />
        <Questions />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="pt-16 text-center sm:pt-[104px]">
      <div className={WRAP}>
        <h1 className={`${display.className} mx-auto max-w-[14ch] text-[3.1rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-[4.6rem] lg:text-[5.5rem]`}>
          The support agent that knows your product.
        </h1>
        <p className="mx-auto mt-7 max-w-[620px] text-base leading-relaxed text-muted sm:text-[19px]">
          Upstep answers customers from your docs and your own API, hands off to your team when it should, and turns every conversation into product insight. Open source, and live in minutes.
        </p>
        <StartForm />
        <p className="mt-4 text-[13px] text-faint">No credit card · Web, React Native &amp; Flutter · Self-host with Docker</p>
      </div>
      <div className={`${WRAP} mt-14 sm:mt-20`}>
        <HeroInbox />
      </div>
    </section>
  );
}

function StartForm({ inverse = false }: { inverse?: boolean }) {
  return (
    <form
      action="/login"
      method="GET"
      className={`mx-auto mt-10 flex max-w-[460px] flex-wrap gap-2 rounded-[28px] border p-1.5 sm:rounded-full ${inverse ? "border-canvas/20 bg-canvas/[0.06]" : "border-line-strong bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]"}`}
    >
      <input
        type="text"
        name="appName"
        autoComplete="off"
        placeholder="Your product name"
        maxLength={80}
        required
        aria-label="Your product name"
        className={`min-h-[46px] min-w-0 flex-[1_1_180px] bg-transparent px-[18px] text-[15px] outline-none ${inverse ? "text-canvas placeholder:text-canvas/55" : "text-ink placeholder:text-faint"}`}
      />
      <button type="submit" className={`${PILL} flex-auto sm:flex-none ${inverse ? "bg-canvas text-ink hover:bg-canvas/90" : "bg-primary text-primary-fg hover:bg-primary/85"}`}>
        Get started free
      </button>
    </form>
  );
}

function Facts() {
  return (
    <section className="pt-16 sm:pt-[72px]">
      <div className={`${WRAP}`}>
        <div className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
          {FACTS.map(([title, detail], index) => (
            <div key={title} className={`py-6 sm:py-7 ${index % 2 ? "border-l border-line pl-5 sm:pl-6" : "pr-5"} ${index === 2 ? "border-t border-line lg:border-l lg:border-t-0 lg:pl-6" : ""} ${index === 3 ? "border-t border-line lg:border-t-0" : ""}`}>
              <p className={`${display.className} text-lg font-semibold tracking-[-0.02em] sm:text-[22px]`}>{title}</p>
              <p className="mt-1.5 text-sm text-muted">{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionIntro({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <h2 id={id} className={`${H2} max-w-[15ch]`}>{title}</h2>
      <p className="max-w-[380px] text-[17px] leading-relaxed text-muted">{children}</p>
    </div>
  );
}

function Tile({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-6 rounded-[22px] border border-line bg-surface p-7 sm:p-8">
      <div>
        <h3 className={`${display.className} text-[22px] font-semibold tracking-[-0.02em]`}>{title}</h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{body}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

function Agent() {
  return (
    <section id="agent" aria-labelledby="agent-heading" className="scroll-mt-20 pt-24 sm:pt-32">
      <div className={WRAP}>
        <SectionIntro id="agent-heading" title="More than a chatbot. A teammate that does the work.">
          Train it on your product in an afternoon. It answers, checks real account data, and knows when to step aside.
        </SectionIntro>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          <Tile title="Learns your product" body="Point it at your website. You review every page it learns, and each answer cites its source.">
            <div className="divide-y divide-line rounded-[14px] border border-line bg-card text-[13px]">
              {[["/docs/exporting-reports", "Learned", "text-success"], ["/docs/team-and-roles", "Learned", "text-success"], ["/pricing", "Review", "text-warning"]].map(([path, state, tone]) => (
                <div key={path} className="flex justify-between gap-3 px-3.5 py-3"><span className="truncate">{path}</span><span className={`font-medium ${tone}`}>{state}</span></div>
              ))}
            </div>
          </Tile>
          <Tile title="Checks real account data" body="Connect your own API. The agent looks up plans, orders and usage for the customer it’s talking to.">
            <div className="rounded-[14px] bg-[#0a0a0a] p-4 font-mono text-xs leading-[1.8] text-[#d4d4d4] dark:border dark:border-line">
              <p><span className="text-[#FF9270]">GET</span> /accounts/<span className="text-[#9fd4a8]">{"{customer_id}"}</span></p>
              <p className="text-[#8a8a8a]">200 · 142 ms</p>
              <p>plan: <span className="text-[#9fd4a8]">&quot;Pro&quot;</span>, seats: <span className="text-[#9fd4a8]">8</span></p>
            </div>
          </Tile>
          <Tile title="Knows when to hand off" body="When a question needs a person, it brings in whoever is online, with a summary so nobody starts from zero.">
            <div className="rounded-[14px] border border-line bg-card p-3.5 text-[13px] leading-relaxed">
              <p className="font-semibold">Handed to Alex</p>
              <p className="mt-1.5 text-muted">Customer reports export stuck at 90%. Already tried a smaller date range. Account is on Pro.</p>
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Inbox() {
  return (
    <section id="support" aria-labelledby="support-heading" className="scroll-mt-20 py-24 sm:py-32">
      <div className={WRAP}>
        <div className="flex flex-wrap items-center gap-14 rounded-[28px] bg-ink px-6 py-12 text-canvas sm:px-12 sm:py-16 lg:gap-16 lg:px-16 lg:py-[72px]">
          <div className="min-w-0 flex-[1_1_380px]">
            <h2 id="support-heading" className={H2}>Your team stays in control.</h2>
            <p className="mt-6 max-w-[440px] text-[17px] leading-relaxed text-canvas/65">
              The agent handles the repeat questions. Your team works the rest from one shared inbox, with the full story in front of them.
            </p>
            <ol className="mt-10 border-t border-canvas/15">
              {INBOX_POINTS.map(([title, text], index) => (
                <li key={title} className="flex gap-5 border-b border-canvas/15 py-5">
                  <span className="pt-0.5 font-mono text-[13px] text-[#FF7A50] dark:text-[#C9481F]">0{index + 1}</span>
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-canvas/65">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link href="/guides/customer-support" className={`${PILL} bg-canvas text-ink hover:bg-canvas/90`}>Set up your agent</Link>
              <span className="text-[13px] text-canvas/55">Included in Pro and Business</span>
            </div>
          </div>

          <div className="flex min-w-0 flex-[1_1_340px] justify-center">
            <div role="img" aria-label="Chat widget showing an AI answer with a source link and a Talk to a person option" className="w-full max-w-[380px] overflow-hidden rounded-[20px] bg-canvas text-ink shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]">
              <div className="flex items-center gap-3 border-b border-line px-[22px] py-5">
                <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-primary text-sm font-semibold text-primary-fg">A</span>
                <div><p className="text-[15px] font-semibold">Acme Support</p><p className="text-xs text-success">● Team online</p></div>
              </div>
              <div className="flex flex-col gap-3.5 bg-surface p-[22px] text-sm leading-relaxed">
                <p className="max-w-[82%] self-end rounded-[14px_14px_4px_14px] bg-primary px-3.5 py-2.5 text-primary-fg">How do I add a teammate?</p>
                <div className="max-w-[88%] self-start rounded-[14px_14px_14px_4px] border border-line bg-card px-3.5 py-3">
                  Open <b>Settings → Team</b>, then choose <b>Invite</b>. Read-only seats are available on every plan.
                  <p className="mt-2.5 border-t border-line pt-2.5 text-xs font-medium text-clay">↗ Managing your team</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["That helped", "Talk to a person"].map((chip) => <span key={chip} className="rounded-full border border-line-strong bg-card px-3 py-[7px] text-xs font-medium">{chip}</span>)}
                </div>
              </div>
              <p className="border-t border-line px-[22px] py-3.5 text-[13px] text-faint">Ask a question…</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Feedback() {
  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 pb-24 sm:pb-32">
      <div className={WRAP}>
        <SectionIntro id="features-heading" title="Every conversation makes the product better.">
          When customers ask for something you don’t have, the agent offers to log it. Requests land on your board with votes, and your roadmap shows what shipped.
        </SectionIntro>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          <Tile title="Prioritise with votes" body="When an idea comes up in chat, customers vote on the match or file a new one.">
            <div className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-card text-sm">
              {[["42", "Save a dashboard filter", true], ["24", "Export reports as PDF", false], ["11", "Slack notifications", false]].map(([votes, title, top]) => (
                <div key={String(title)} className="flex items-center gap-3.5 px-4 py-3.5">
                  <span className={`min-w-[46px] rounded-lg border py-[5px] text-center font-semibold ${top ? "border-primary bg-primary text-primary-fg" : "border-line-strong"}`}>▲ {votes}</span>
                  <span className="font-medium">{title}</span>
                </div>
              ))}
            </div>
            <MoreLink href="/feedback-board">Explore feedback boards</MoreLink>
          </Tile>
          <Tile title="A roadmap people trust" body="Triage with statuses, labels and assignees. Publish only what you choose to share.">
            <div className="grid grid-cols-3 gap-2.5 text-[13px]">
              {[["Planned", "text-muted", ["PDF export", "Slack alerts"]], ["In progress", "text-info", ["Saved filters"]], ["Shipped", "text-success", ["CSV exports", "Dark mode"]]].map(([label, tone, items]) => (
                <div key={String(label)} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-card p-3">
                  <p className={`font-semibold ${tone}`}>{label}</p>
                  {(items as string[]).map((item) => <p key={item} className="truncate rounded-lg border border-line px-2 py-2">{item}</p>)}
                </div>
              ))}
            </div>
            <MoreLink href="/guides/how-to-build-a-public-roadmap">Learn to publish a roadmap</MoreLink>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="mt-6 inline-block border-b border-ink pb-0.5 text-sm font-semibold hover:border-clay hover:text-clay">{children}</Link>;
}

function Developers() {
  return (
    <section id="integrate" aria-labelledby="integrate-heading" className="scroll-mt-20 border-y border-line bg-surface py-24 sm:py-[120px]">
      <div className={`${WRAP} flex flex-wrap items-center gap-14 lg:gap-16`}>
        <div className="min-w-0 flex-[1_1_340px]">
          <h2 id="integrate-heading" className={H2}>Live in your app in five minutes.</h2>
          <p className="mt-6 max-w-[420px] text-[17px] leading-relaxed text-muted">
            One script tag on the web, or native SDKs for React, React Native and Flutter. Your coding agent can work the board through MCP.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {["JavaScript", "React", "React Native", "Flutter", "MCP server"].map((sdk) => (
              <span key={sdk} className="rounded-full border border-line-strong bg-card px-3.5 py-2 text-[13px] font-medium">{sdk}</span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            <MoreLink href="/guides">Read the developer guides</MoreLink>
            <MoreLink href="https://github.com/TheBugEater/upstep#self-host-in-two-minutes">Self-host with Docker</MoreLink>
          </div>
        </div>
        <div className="min-w-0 flex-[1_1_480px]"><CodeShowcase /></div>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section aria-labelledby="faq-heading" className="pb-24 sm:pb-32">
      <div className={`${WRAP} flex flex-wrap gap-10 lg:gap-16`}>
        <h2 id="faq-heading" className={`${H2} flex-[1_1_300px]`}>Questions, answered.</h2>
        <div className="min-w-0 flex-[2_1_520px] border-t border-line">
          {FAQS.map(({ question, answer }, index) => (
            <details key={question} open={index === 0} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[17px] font-semibold hover:text-clay [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden className="text-[22px] font-normal transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-10 text-[15px] leading-relaxed text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section aria-labelledby="get-started-heading" className="pb-24">
      <div className={WRAP}>
        <div className="rounded-[28px] bg-ink px-6 py-20 text-center text-canvas sm:py-24">
          <h2 id="get-started-heading" className={`${display.className} mx-auto max-w-[14ch] text-[2.6rem] font-semibold leading-none tracking-[-0.045em] sm:text-[4rem]`}>
            Put your support agent to work today.
          </h2>
          <p className="mx-auto mt-6 max-w-[460px] text-[17px] leading-relaxed text-canvas/65">
            Connect your website, review what it learned, and go live in minutes.
          </p>
          <StartForm inverse />
        </div>
      </div>
    </section>
  );
}
