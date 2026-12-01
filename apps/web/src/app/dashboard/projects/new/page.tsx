"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SupportIcon } from "@/components/support/SupportIcons";
import { useOnRamp } from "@onramp-sdk/react";

export default function NewProjectPage() {
  const router = useRouter();
  const { step } = useOnRamp();
  const [website, setWebsite] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [limitHit, setLimitHit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<{ id: string; apiKey: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, website }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
      };
      if (data.code === "PROJECT_LIMIT") {
        step("project_limit_hit");
        setLimitHit(true);
        setError(data.error ?? "You've reached your project limit.");
      } else {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Failed to create project.",
        );
      }
      setLoading(false);
      return;
    }

    const project = (await res.json()) as {
      id: string;
      apiKey: string;
      supportSetupQueued?: boolean;
    };
    if (project.supportSetupQueued) {
      router.push(`/dashboard/projects/${project.id}?tab=support&setup=1`);
      router.refresh();
      return;
    }
    step("project_created");
    setCreated(project);
    setLoading(false);
  }

  async function copyKey() {
    if (!created) return;
    await navigator.clipboard.writeText(created.apiKey);
    step("api_key_copied");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (created) {
    return (
      <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-xl">
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-success/15 text-lg text-success">
            ✓
          </div>
          <div className="mb-2 text-[10px] font-semibold text-faint">
            Project created
          </div>
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
            Add your publishable key
          </h1>
          <p className="text-sm text-muted mt-2">
            Put this key in your browser or mobile SDK configuration. It
            identifies the project and is safe to ship in a client application;
            it does not grant dashboard or MCP access.
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-card p-5 shadow-soft">
            <p className="text-xs font-semibold text-muted mb-3">
              Publishable SDK key
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm font-mono bg-surface border border-line rounded-xl px-4 py-3 text-ink break-all">
                {created.apiKey}
              </code>
              <button
                onClick={copyKey}
                className="text-sm px-4 py-3 rounded-full bg-primary text-primary-fg font-semibold hover:opacity-85 transition shrink-0"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <p className="text-xs text-muted mt-3">
              You can copy or rotate this key later from Project settings.
            </p>
          </div>

          <button
            onClick={() => {
              router.push(`/dashboard/projects/${created.id}`);
              router.refresh();
            }}
            className="mt-6 w-full py-3 bg-primary text-primary-fg rounded-full font-semibold text-sm hover:bg-primary/85 transition shadow-soft"
          >
            Go to project →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-xl">
        <Link
          href="/dashboard"
          className="text-sm text-muted hover:text-ink transition inline-flex items-center gap-1.5 mb-8"
        >
          ← Home
        </Link>

        <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[2.5rem]">
          Set up your support agent
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Start with your website. Your agent reads it, shows you what it
          learned, and asks a few questions before it talks to customers.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-[22px] border border-line bg-card p-6 sm:p-7"
        >
          <div>
            <label
              htmlFor="project-website"
              className="block text-sm font-medium text-ink-soft mb-2"
            >
              Business website
            </label>
            <input
              id="project-website"
              type="text"
              placeholder="yourbusiness.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              maxLength={253}
              autoFocus
              className="w-full rounded-full border border-line-strong bg-card px-5 py-3 text-sm text-ink placeholder-faint focus:border-ink focus:outline-none"
            />
            <p className="mt-2 text-xs leading-5 text-muted">
              On Pro and Business, your agent learns from the public pages. No
              website yet? Give the project a name below and start with
              feedback; you can add the agent later.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-soft mb-2">
              Project name (optional with a website)
            </label>
            <input
              type="text"
              placeholder="e.g. My iOS App"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={!website.trim()}
              maxLength={80}
              className="w-full rounded-full border border-line-strong bg-card px-5 py-3 text-sm text-ink placeholder-faint transition focus:border-ink focus:outline-none"
            />
          </div>

          {error && !limitHit && <p className="text-danger text-sm">{error}</p>}

          {limitHit ? (
            <div className="rounded-xl border border-clay/30 bg-clay-tint px-4 py-4">
              <p className="text-sm text-ink-soft">{error}</p>
              <Link
                href="/dashboard/billing"
                className="mt-3 inline-flex items-center gap-2 bg-primary text-primary-fg rounded-full px-4 py-2 text-sm font-semibold hover:bg-primary/85 transition"
              >
                View plans →
              </Link>
            </div>
          ) : (
            <button
              type="submit"
              disabled={loading || (!name.trim() && !website.trim())}
              className="w-full py-3 bg-primary text-primary-fg rounded-full font-semibold text-sm hover:bg-primary/85 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-soft"
            >
              {loading
                ? "Setting up…"
                : website.trim()
                  ? "Create and start learning"
                  : "Create project"}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
