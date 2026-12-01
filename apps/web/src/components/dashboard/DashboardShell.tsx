"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { feedbackWidgetEnabled, openFeedbackWidget } from "@/components/UpstepWidget";
import { Avatar } from "@/components/Avatar";
import { AvatarPicker, type ShellAvatar } from "@/components/dashboard/AvatarPicker";

export interface ShellProject {
  id: string;
  name: string;
  feedbackCount: number;
  activeCount: number;
  completedCount: number;
  pendingCount: number;
}

interface Props {
  children: React.ReactNode;
  email: string;
  name: string | null | undefined;
  plan: string;
  avatar: ShellAvatar;
  projects: ShellProject[];
}

const paths = {
  home: <path d="M3 11 12 4l9 7v8a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-8Z" />,
  overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  board: <><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="11" rx="1.5" /><rect x="17" y="4" width="4" height="7" rx="1.5" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z" />,
  inbox: <><path d="M4 5h16l1 10H3L4 5Z" /><path d="M3 15h5l1.5 2h5l1.5-2h5v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3Z" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  sparkle: <path d="m12 3 1.3 4.2L17 9l-3.7 1.8L12 15l-1.3-4.2L7 9l3.7-1.8L12 3ZM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15ZM19 13l.6 1.9 1.9.6-1.9.6L19 18l-.6-1.9-1.9-.6 1.9-.6L19 13Z" />,
  plug: <><path d="M8 12h8M9 8V4M15 8V4M7 8h10v3a5 5 0 0 1-5 5v4" /></>,
  sliders: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
  tag: <><path d="M20 13 13 20 4 11V4h7l9 9Z" /><circle cx="8.5" cy="8.5" r="1" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3 10h18" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.8 9a2.3 2.3 0 1 1 3 2.2c-.6.3-.8.8-.8 1.8M12 17h.01" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m8 10 4 4 4-4" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  collapse: <path d="m15 18-6-6 6-6" />,
  expand: <path d="m9 18 6-6-6-6" />,
  logout: <path d="m10 17 5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />,
};

type IconName = keyof typeof paths;

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`h-[18px] w-[18px] ${className}`} aria-hidden>{paths[name]}</svg>;
}

export function DashboardShell({ children, email, name, plan, avatar, projects }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [liveProjects, setLiveProjects] = useState(projects);
  const [avatarImage, setAvatarImage] = useState(avatar.image);
  const projectMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localStorage.getItem("upstep:sidebar") === "collapsed") setExpanded(false);
  }, []);

  useEffect(() => setLiveProjects(projects), [projects]);
  useEffect(() => setAvatarImage(avatar.image), [avatar.image]);

  useEffect(() => {
    function updateCounts(event: Event) {
      const detail = (event as CustomEvent<Partial<ShellProject> & { id: string }>).detail;
      setLiveProjects((current) => current.map((project) => project.id === detail.id ? { ...project, ...detail } : project));
    }
    window.addEventListener("upstep:project-counts", updateCounts);
    return () => window.removeEventListener("upstep:project-counts", updateCounts);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProjectMenuOpen(false);
    setProfileOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    function closeMenus(event: MouseEvent) {
      if (!projectMenuRef.current?.contains(event.target as Node)) setProjectMenuOpen(false);
    }
    window.addEventListener("mousedown", closeMenus);
    return () => window.removeEventListener("mousedown", closeMenus);
  }, []);

  function toggleExpanded() {
    setExpanded((value) => {
      localStorage.setItem("upstep:sidebar", value ? "collapsed" : "expanded");
      return !value;
    });
  }

  const currentProjectId = pathname.match(/\/dashboard\/projects\/([^/]+)/)?.[1];
  const currentProject = liveProjects.find((project) => project.id === currentProjectId);
  const activeTab = searchParams.get("tab") ?? "support";
  const agentView = ["knowledge", "connectors"].includes(searchParams.get("view") ?? "");
  const setupGuideOpen = searchParams.get("setup") === "1";
  const panelExpanded = expanded || mobileOpen;
  const pageTitle = currentProject
    ? (setupGuideOpen ? "Setup guide" : ({ support: agentView ? "Agent" : "Inbox", feedback: "Feedback board", completed: "Completed", pending: "Review queue", mcp: "MCP & agents", integrations: "Integrations", settings: "Settings" }[activeTab] ?? "Inbox"))
    : pathname.startsWith("/dashboard/billing") ? "Billing" : pathname.startsWith("/dashboard/projects/new") ? "New project" : "Home";

  const projectHref = (tab: string, panel?: string) => currentProject ? `/dashboard/projects/${currentProject.id}?tab=${tab}${panel ? `&panel=${panel}` : ""}` : "/dashboard";

  return (
    <div className="min-h-screen bg-canvas">
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-3 backdrop-blur-xl lg:hidden">
        <button onClick={() => setMobileOpen(true)} className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-card" aria-label="Open navigation"><Icon name="menu" /></button>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink">{pageTitle}</p>{currentProject && <p className="truncate text-[11px] text-faint">{currentProject.name}</p>}</div>
        {currentProject && <Link href={projectHref("feedback")} className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-fg" aria-label="New task"><Icon name="plus" className="h-4 w-4" /></Link>}
      </header>

      {mobileOpen && <button className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <aside className={`fixed inset-y-0 left-0 z-[70] flex w-[268px] flex-col border-r border-line bg-surface transition-[width,transform] duration-200 ${expanded ? "lg:w-[240px]" : "lg:w-[64px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className={`flex h-14 shrink-0 items-center ${panelExpanded ? "px-4" : "justify-center"}`}>
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5">
            <LogoMark size={28} />
            {panelExpanded && <span className="text-[15px] font-bold tracking-[-0.02em] text-ink">Upstep</span>}
          </Link>
          <button onClick={() => setMobileOpen(false)} className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-muted lg:hidden" aria-label="Close navigation"><Icon name="close" /></button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 px-3 pb-3">
          <div ref={projectMenuRef} className="relative">
            <button onClick={() => setProjectMenuOpen((value) => !value)} aria-expanded={projectMenuOpen} className={`flex h-12 w-full items-center rounded-xl border border-line bg-card text-left shadow-soft transition hover:border-line-strong ${panelExpanded ? "gap-2.5 px-2.5" : "justify-center"}`} title={currentProject?.name ?? "Select project"}>
              <ProjectAvatar project={currentProject} />
              {panelExpanded && <><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-ink">{currentProject?.name ?? "Select project"}</span><span className="block truncate text-[11px] text-faint">{currentProject ? `${currentProject.activeCount} open on the board` : `${liveProjects.length} project${liveProjects.length === 1 ? "" : "s"}`}</span></span><Icon name="chevron" className={`h-4 w-4 text-faint transition ${projectMenuOpen ? "rotate-180" : ""}`} /></>}
            </button>

            {projectMenuOpen && (
              <div className={`absolute top-14 z-50 overflow-hidden rounded-xl border border-line bg-card p-1.5 shadow-lift ${panelExpanded ? "inset-x-0" : "left-0 w-64"}`}>
                <div className="px-2 pb-1.5 pt-1 text-[11px] font-semibold text-faint">Switch project</div>
                <div className="max-h-64 overflow-y-auto">
                  {liveProjects.map((project) => <Link key={project.id} href={`/dashboard/projects/${project.id}`} className={`flex items-center gap-2.5 rounded-lg px-2 py-2 transition hover:bg-raised ${project.id === currentProjectId ? "bg-raised" : ""}`}><ProjectAvatar project={project} /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-ink">{project.name}</span><span className="block text-[11px] text-faint">{project.activeCount} active</span></span>{project.id === currentProjectId && <span className="h-1.5 w-1.5 rounded-full bg-clay" />}</Link>)}
                </div>
                <div className="mt-1 border-t border-line pt-1"><Link href="/dashboard" className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-muted hover:bg-raised hover:text-ink"><Icon name="home" className="h-4 w-4" />Home and all projects</Link><Link href="/dashboard/projects/new" className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-muted hover:bg-raised hover:text-ink"><Icon name="plus" className="h-4 w-4" />Create project</Link></div>
              </div>
            )}
          </div>

          <nav className="min-h-0 flex-1 overflow-y-auto scrollbar-none" aria-label="Dashboard">
            <NavGroup><NavItem href="/dashboard" label="Home" icon="home" active={pathname === "/dashboard"} expanded={panelExpanded} /></NavGroup>
            {currentProject && (
              <>
                <NavGroup label="Support" expanded={panelExpanded}>
                  <NavItem href={projectHref("support")} label="Inbox" icon="chat" active={activeTab === "support" && !agentView} expanded={panelExpanded} />
                  <NavItem href={`${projectHref("support")}&view=knowledge`} label="Agent" icon="sparkle" active={activeTab === "support" && agentView} expanded={panelExpanded} />
                </NavGroup>
                <NavGroup label="Product" expanded={panelExpanded}>
                  <NavItem href={projectHref("feedback")} label="Feedback board" icon="board" active={activeTab === "feedback"} count={currentProject.activeCount} expanded={panelExpanded} />
                  <NavItem href={projectHref("pending")} label="Review queue" icon="clock" active={activeTab === "pending"} count={currentProject.pendingCount} attention={currentProject.pendingCount > 0} expanded={panelExpanded} />
                  <NavItem href={projectHref("completed")} label="Completed" icon="check" active={activeTab === "completed"} count={currentProject.completedCount} expanded={panelExpanded} />
                </NavGroup>
                <NavGroup label="Workspace" expanded={panelExpanded}>
                  <NavItem href={projectHref("integrations")} label="Integrations" icon="plug" active={activeTab === "integrations"} expanded={panelExpanded} />
                  <NavItem href={projectHref("mcp")} label="MCP & agents" icon="sparkle" active={activeTab === "mcp"} expanded={panelExpanded} />
                  <NavItem href={projectHref("settings")} label="Settings" icon="gear" active={activeTab === "settings" && !setupGuideOpen} expanded={panelExpanded} />
                </NavGroup>
              </>
            )}
          </nav>

          {currentProject && panelExpanded && (
            <Link href={`${projectHref("settings")}&setup=1`} className={`group rounded-xl border p-3 transition ${setupGuideOpen ? "border-clay/40 bg-clay-tint" : "border-line bg-card hover:border-line-strong"}`}>
              <span className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="help" className="h-4 w-4 text-clay" />Setup guide</span>
              <span className="mt-1 block text-[11px] leading-4 text-muted">Put the agent in your app, teach it, and invite your team.</span>
            </Link>
          )}
          {currentProject && !panelExpanded && <NavItem href={`${projectHref("settings")}&setup=1`} label="Setup guide" icon="help" active={setupGuideOpen} expanded={false} />}
          {feedbackWidgetEnabled && (
            <button type="button" onClick={() => { setMobileOpen(false); openFeedbackWidget(); }} title="Send feedback about Upstep" className={`flex h-10 w-full items-center rounded-lg text-[13px] font-medium text-muted transition hover:bg-card/60 hover:text-ink ${panelExpanded ? "gap-2.5 px-2.5" : "justify-center"}`}>
              <Icon name="chat" className="text-faint" />
              {panelExpanded ? <span className="min-w-0 flex-1 truncate text-left">Send feedback</span> : <span className="sr-only">Send feedback</span>}
            </button>
          )}
        </div>

        <div className="relative border-t border-line p-2">
          {profileOpen && (
            <div className={`absolute bottom-14 z-50 rounded-xl border border-line bg-card p-1.5 shadow-lift ${panelExpanded ? "inset-x-2" : "left-2 w-60"}`}>
              <div className="flex items-center gap-2.5 border-b border-line px-2.5 py-2"><Avatar name={name} email={email} src={avatarImage} size={32} tone="primary" decorative /><div className="min-w-0"><p className="truncate text-xs font-semibold text-ink">{name || email}</p><p className="truncate text-[11px] text-faint">{email}</p></div></div>
              <AvatarPicker name={name} email={email} avatar={avatar} onChange={setAvatarImage} />
              <div className="py-1">
                <MenuLink href="/dashboard/billing" icon="card" label="Billing & plan" />
                <MenuLink href="/guides" icon="help" label="Help & guides" />
                <MenuLink href="https://github.com/TheBugEater/upstep" icon="sparkle" label="Source code" />
              </div>
              <div className="flex items-center justify-between border-t border-line px-2.5 py-1.5"><span className="text-xs text-muted">Theme</span><ThemeToggle className="!h-8 !w-8 !border-0 !bg-transparent" /></div>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted hover:bg-raised hover:text-danger"><Icon name="logout" className="h-4 w-4" />Sign out</button>
            </div>
          )}
          <button onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen} className={`flex h-11 w-full items-center rounded-lg hover:bg-card ${panelExpanded ? "gap-2.5 px-1.5" : "justify-center"}`}><Avatar name={name} email={email} src={avatarImage} size={28} tone="primary" decorative={panelExpanded} />{panelExpanded && <><span className="min-w-0 flex-1 text-left"><span className="block truncate text-xs font-medium text-ink">{name || email.split("@")[0]}</span><span className="block text-[11px] text-faint">{plan.charAt(0) + plan.slice(1).toLowerCase()} plan</span></span><span className="text-xs text-faint" aria-hidden>•••</span></>}</button>
        </div>

        <button onClick={toggleExpanded} className="absolute -right-3 top-[72px] hidden h-6 w-6 place-items-center rounded-full border border-line bg-card text-faint shadow-soft hover:text-ink lg:grid" aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}><Icon name={expanded ? "collapse" : "expand"} className="h-3 w-3" /></button>
      </aside>

      <main className={`min-h-screen pt-14 transition-[padding] duration-200 lg:pt-0 ${expanded ? "lg:pl-[240px]" : "lg:pl-[64px]"}`}>{children}</main>
    </div>
  );
}

function ProjectAvatar({ project }: { project?: ShellProject | undefined }) {
  return <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-raised text-[11px] font-bold text-ink">{project?.name[0]?.toUpperCase() ?? "+"}</span>;
}

function NavGroup({ children, label, expanded = true }: { children: React.ReactNode; label?: string; expanded?: boolean }) {
  return (
    <div className={`space-y-0.5 ${label ? "mt-5" : ""}`}>
      {label && (expanded ? <p className="px-2.5 pb-1.5 text-xs font-medium text-faint">{label}</p> : <div className="mx-2 mb-2 h-px bg-line" />)}
      {children}
    </div>
  );
}

function MenuLink({ href, icon, label }: { href: string; icon: IconName; label: string }) {
  return <Link href={href} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted hover:bg-raised hover:text-ink"><Icon name={icon} className="h-4 w-4" />{label}</Link>;
}

function NavItem({ href, label, icon, active, count, attention = false, expanded }: { href: string; label: string; icon: IconName; active: boolean; count?: number; attention?: boolean; expanded: boolean }) {
  return <Link href={href} title={label} aria-current={active ? "page" : undefined} className={`relative flex h-10 items-center rounded-lg text-[13px] transition ${expanded ? "gap-2.5 px-2.5" : "justify-center"} ${active ? "border border-line bg-card font-semibold text-ink" : "border border-transparent font-medium text-muted hover:bg-card/60 hover:text-ink"}`}><Icon name={icon} className={active ? "text-clay" : "text-faint"} />{expanded && <><span className="min-w-0 flex-1 truncate">{label}</span>{typeof count === "number" && count > 0 && <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold ${attention ? "bg-clay text-clay-fg" : "text-faint"}`}>{count > 99 ? "99+" : count}</span>}</>}{!expanded && attention && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-clay" />}</Link>;
}
