"use client";

import { useEffect, useState, useTransition } from "react";
import type { TeamMember } from "@/components/workspace/ProjectWorkspace";
import { Avatar } from "@/components/Avatar";
import { EmailSettings } from "./EmailSettings";
import { btn, field, Notice, Panel, Pill, SettingsSection, Switch } from "./ui";

interface Props {
  projectId: string;
  apiKey: string;
  moderationEnabled: boolean;
  isOwner: boolean;
  canManage: boolean;
  currentUserId: string;
  teamMembers: TeamMember[];
  onTeamChange: (members: TeamMember[]) => void;
}

type PendingInvitation = { id: string; email: string; expiresAt: string; lastSentAt: string; createdAt: string };
type InviteResponse = { error?: string; emailQueued?: boolean; alreadyMember?: boolean; invitation?: PendingInvitation | null };

export function SettingsTab({
  projectId,
  apiKey: initialKey,
  moderationEnabled,
  isOwner,
  canManage,
  currentUserId,
  onTeamChange,
  teamMembers: initialMembers,
}: Props) {
  // ── API key ──────────────────────────────────────────────────────────────────
  const [key, setKey] = useState(initialKey);
  const [rotating, startRotate] = useTransition();
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedNew, setCopiedNew] = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);

  // ── Moderation ───────────────────────────────────────────────────────────────
  const [modOn, setModOn] = useState(moderationEnabled);
  const [modPending, startMod] = useTransition();

  // ── Team ─────────────────────────────────────────────────────────────────────
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [inviteNotice, setInviteNotice] = useState("");
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [loadingInvitations, setLoadingInvitations] = useState(canManage);
  const [invitationAction, setInvitationAction] = useState<string | null>(null);
  const [pendingError, setPendingError] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [changingRole, setChangingRole] = useState<string | null>(null);

  useEffect(() => {
    if (!canManage) return;
    const controller = new AbortController();
    void fetch(`/api/projects/${projectId}/invitations`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error("Couldn't load pending invitations.");
        setInvitations(await res.json() as PendingInvitation[]);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setPendingError(error instanceof Error ? error.message : "Couldn't load pending invitations.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoadingInvitations(false); });
    return () => controller.abort();
  }, [canManage, projectId]);

  function updateInvitation(invitation: PendingInvitation) {
    setInvitations((previous) => [...previous.filter((item) => item.id !== invitation.id), invitation]);
  }

  async function manageInvitation(id: string, action: "resend" | "revoke") {
    setInvitationAction(id);
    setInviteError("");
    setInviteNotice("");
    try {
      const url = `/api/projects/${projectId}/invitations/${id}${action === "resend" ? "/resend" : ""}`;
      const res = await fetch(url, { method: action === "resend" ? "POST" : "DELETE" });
      const data = await res.json() as InviteResponse;
      if (!res.ok) throw new Error(data.error || "Couldn't update this invitation.");
      if (action === "revoke" || data.alreadyMember) {
        setInvitations((previous) => previous.filter((item) => item.id !== id));
      } else if (data.invitation) updateInvitation(data.invitation);
      setInviteNotice(action === "revoke" ? "Invitation revoked." : data.alreadyMember ? "This teammate has already joined."
        : data.emailQueued ? "Invitation email queued. The previous link no longer works." : "An invitation is already pending. Try again shortly if you need a new link.");
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : "Couldn't update this invitation.");
    } finally {
      setInvitationAction(null);
    }
  }

  async function rotateKey() {
    startRotate(async () => {
      const res = await fetch(`/api/projects/${projectId}/rotate-key`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { apiKey: string };
        setKey(data.apiKey);
        setNewKey(data.apiKey);
        setConfirmRotate(false);
      }
    });
  }

  async function copyKey() {
    await navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function copyNewKey() {
    if (!newKey) return;
    await navigator.clipboard.writeText(newKey);
    setCopiedNew(true);
    setTimeout(() => setCopiedNew(false), 2000);
  }

  async function toggleMod() {
    const next = !modOn;
    setModOn(next);
    startMod(async () => {
      await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationEnabled: next }),
      });
    });
  }

  async function inviteMember(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim() || inviting) return;
    setInviting(true);
    setInviteError("");
    setInviteNotice("");
    try {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim() }),
      });
      const data = (await res.json()) as InviteResponse;
      if (!res.ok) {
        setInviteError((data as { error?: string }).error ?? "Failed to add member.");
      } else {
        if (data.invitation) updateInvitation(data.invitation);
        setInviteNotice(data.alreadyMember ? "This teammate already has access to this project."
          : data.emailQueued ? "Invitation email queued. They can create an account when they accept."
          : "An invitation is already pending for this email. Use Resend below if needed.");
        setInviteEmail("");
      }
    } catch {
      setInviteError("Couldn't add this teammate. Please try again.");
    } finally {
      setInviting(false);
    }
  }

  async function removeMember(userId: string) {
    setRemoving(userId);
    setInviteError("");
    try {
      const res = await fetch(`/api/projects/${projectId}/members/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Couldn't remove this teammate.");
      const next = members.filter((m) => m.id !== userId);
      setMembers(next);
      onTeamChange(next);
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : "Couldn't remove this teammate.");
    } finally {
      setRemoving(null);
    }
  }

  async function changeRole(userId: string, role: "ADMIN" | "MEMBER") {
    setChangingRole(userId);
    setInviteError("");
    try {
      const res = await fetch(`/api/projects/${projectId}/members/${userId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }) });
      if (!res.ok) throw new Error("Couldn't change this teammate's role.");
      const next = members.map((m) => m.id === userId ? { ...m, role } : m);
      setMembers(next);
      onTeamChange(next);
      setInviteNotice(`Role changed to ${role === "ADMIN" ? "Admin" : "Member"}.`);
    } catch (error) { setInviteError(error instanceof Error ? error.message : "Couldn't change this teammate's role."); }
    finally { setChangingRole(null); }
  }

  const maskedKey = key.slice(0, 12) + "•".repeat(Math.max(0, key.length - 12));

  return (
    <div className="max-w-[1040px]">
      <EmailSettings projectId={projectId} />

      <SettingsSection
        id="team"
        title="Team"
        description="Members answer customers in the inbox, comment on and assign tasks. Admins also manage the agent, integrations and invitations. Only the owner changes roles or rotates keys."
      >
        <Panel flush>
          <ul className="divide-y divide-line">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-5 py-3.5">
                <Avatar name={m.name} email={m.email} src={m.image} size={34} tone="accent" decorative />
                <div className="min-w-0 flex-1">
                  {m.name && <p className="truncate text-sm font-semibold text-ink">{m.name}{m.id === currentUserId && <span className="font-normal text-faint"> (you)</span>}</p>}
                  <p className={`truncate text-[13px] ${m.name ? "text-muted" : "font-semibold text-ink"}`}>{m.email}</p>
                </div>
                {isOwner && m.role !== "OWNER" ? (
                  <select
                    aria-label={`Role for ${m.name || m.email}`}
                    value={m.role}
                    disabled={!!changingRole}
                    onChange={(e) => void changeRole(m.id, e.target.value as "ADMIN" | "MEMBER")}
                    className="h-8 rounded-full border border-line-strong bg-card px-3 text-xs font-semibold text-ink disabled:opacity-40"
                  >
                    <option value="MEMBER">Member</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                ) : (
                  <Pill tone={m.role === "OWNER" ? "accent" : "neutral"}>{m.role === "OWNER" ? "Owner" : m.role === "ADMIN" ? "Admin" : "Member"}</Pill>
                )}
                {canManage && m.role !== "OWNER" && (isOwner || m.role === "MEMBER") && m.id !== currentUserId && (
                  <button
                    onClick={() => void removeMember(m.id)}
                    disabled={removing === m.id}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-faint transition hover:bg-raised hover:text-danger disabled:opacity-40"
                    aria-label={`Remove ${m.email}`}
                  >
                    {removing === m.id ? "…" : "✕"}
                  </button>
                )}
              </li>
            ))}
          </ul>

          {canManage && (
            <div className="border-t border-line p-5">
              <form onSubmit={(e) => void inviteMember(e)} className="flex flex-wrap gap-2">
                <label htmlFor="invite-email" className="sr-only">Teammate email</label>
                <input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => { setInviteEmail(e.target.value); setInviteError(""); setInviteNotice(""); }}
                  placeholder="teammate@company.com"
                  className={`${field} min-w-0 flex-[1_1_220px]`}
                />
                <button type="submit" disabled={inviting || !inviteEmail.trim()} className={`${btn.primary} h-10`}>
                  {inviting ? "Sending…" : "Invite"}
                </button>
              </form>
              {inviteError && <p className="mt-2 text-xs text-danger">{inviteError}</p>}
              {inviteNotice && <p className="mt-2 text-xs text-muted" role="status">{inviteNotice}</p>}
              <p className="mt-3 text-xs text-faint">Invite any email address. They can create an account when accepting. Invitations expire after seven days.</p>
            </div>
          )}

          {canManage && (
            <div className="border-t border-line p-5">
              <h3 className="text-[13px] font-semibold text-ink">Pending invitations</h3>
              {loadingInvitations && <p className="mt-2 text-xs text-muted">Loading invitations…</p>}
              {pendingError && <p className="mt-2 text-xs text-danger" role="alert">{pendingError}</p>}
              {!loadingInvitations && !pendingError && invitations.length === 0 && <p className="mt-2 text-xs text-faint">No pending invitations.</p>}
              <ul className="mt-2 divide-y divide-line">
                {invitations.map((invitation) => (
                  <li key={invitation.id} className="flex flex-wrap items-center gap-2 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-ink">{invitation.email}</p>
                      <p className="text-xs text-faint">{new Date(invitation.expiresAt) <= new Date() ? "Expired" : `Expires ${new Date(invitation.expiresAt).toLocaleDateString()}`}</p>
                    </div>
                    <button type="button" disabled={!!invitationAction} onClick={() => void manageInvitation(invitation.id, "resend")} className={btn.ghost}>{invitationAction === invitation.id ? "Updating…" : "Resend"}</button>
                    <button type="button" disabled={!!invitationAction} onClick={() => void manageInvitation(invitation.id, "revoke")} className={`${btn.ghost} hover:text-danger`}>Revoke</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      </SettingsSection>

      {isOwner && (
        <SettingsSection
          id="sdk-key"
          title="Publishable SDK key"
          description="Identifies this project to the chat widget and SDKs. It is safe to ship in client apps and never grants dashboard or MCP access."
        >
          <Panel className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-[1_1_240px] truncate rounded-full border border-line bg-surface px-4 py-2.5 font-mono text-xs text-ink-soft">{maskedKey}</code>
              <button onClick={() => void copyKey()} className={btn.secondary}>{copied ? "Copied" : "Copy"}</button>
            </div>

            {newKey && (
              <Notice tone="warning">
                <p className="font-semibold">Update every installed SDK with this new key.</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <code className="min-w-0 flex-[1_1_240px] break-all rounded-[10px] border border-warning/30 bg-card px-3 py-2 font-mono text-xs text-ink">{newKey}</code>
                  <button onClick={() => void copyNewKey()} className={btn.primary}>{copiedNew ? "Copied" : "Copy"}</button>
                </div>
                <button onClick={() => setNewKey(null)} className="mt-2 text-xs font-semibold text-ink underline-offset-4 hover:underline">I&apos;ve saved it, dismiss</button>
              </Notice>
            )}

            {confirmRotate ? (
              <Notice tone="danger">
                <p><strong>This cannot be undone.</strong> The old key stops working immediately, and live apps using it break until you update them.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => void rotateKey()} disabled={rotating} className={btn.danger}>{rotating ? "Rotating…" : "Rotate key"}</button>
                  <button onClick={() => setConfirmRotate(false)} className={btn.secondary}>Cancel</button>
                </div>
              </Notice>
            ) : (
              <button onClick={() => setConfirmRotate(true)} className={`${btn.secondary} hover:border-danger/40 hover:text-danger`}>Rotate key…</button>
            )}
          </Panel>
        </SettingsSection>
      )}

      {canManage && (
        <SettingsSection
          id="moderation"
          title="Feedback review"
          description="Decide whether customer ideas and feedback go live straight away. Support conversations and their tickets are always private."
        >
          <Panel>
            <div className="flex items-start justify-between gap-6">
              <div>
                <p id="moderation-label" className="text-sm font-semibold text-ink">Hold feedback for review</p>
                <p className="mt-1 text-[13px] text-muted">
                  {modOn
                    ? "New submissions wait in the review queue until you approve them."
                    : "New submissions go live on the board immediately."}
                </p>
              </div>
              <Switch on={modOn} onChange={() => void toggleMod()} disabled={modPending} labelledBy="moderation-label" />
            </div>
          </Panel>
        </SettingsSection>
      )}

      {!canManage && (
        <SettingsSection title="Project settings">
          <Notice>The agent, keys and moderation are managed by the project owner and admins.</Notice>
        </SettingsSection>
      )}
    </div>
  );
}
