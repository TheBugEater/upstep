export const MCP_TASK_WORKFLOW =
  "When asked to implement or fix a task, update its status throughout the work; a final chat reply does not complete the UpStep task. " +
  "First read get_feedback and list_statuses (or get_project_overview) to identify the task and actual project columns. " +
  "Before starting implementation, call update_feedback with the task id, the project's In Progress column as status_name, and lifecycle_status=IN_PROGRESS. " +
  "For custom column names, use the existing column that represents active work; do not invent or rename columns. If the appropriate column is unclear or missing, ask the user which to use. " +
  "After the requested work and relevant validation are complete (including deployment when requested), call update_feedback with the same task id, an existing column with is_done=true as status_name, and lifecycle_status=DONE. " +
  "Check that the tool succeeded and that updated.board_column and updated.lifecycle_status confirm the intended state before reporting completion. " +
  "Then call add_comment on the same task with a concise completion note: summarize what changed, state the validation actually performed and its result, and include the verified commit SHA, pull request URL, and deployment URL when available. " +
  "Completion comments are part of this workflow unless the user explicitly requests no comments. Never invent commit IDs, links, successful tests, or deployment results; omit evidence that is unavailable. " +
  "Check that add_comment returned posted=true. If posting fails, keep the verified completion status and report that the completion comment could not be saved. Before retrying an uncertain comment request, read get_feedback to avoid posting the same completion note twice. " +
  "If work is blocked, fails validation, or remains incomplete, do not mark it done; use an existing blocked column when appropriate, otherwise leave it In Progress, and explain the blocker in your reply. " +
  "Read-only browsing or triage does not start or complete tasks. Change only tasks you are actually working on. " +
  "Comments may be customer-visible: keep completion notes suitable for that audience and exclude secrets. Other progress comments require a user request.";

export function mcpInstructions(projectName: string, actor?: { id: string; name: string; role: string } | null) {
  return `Upstep project ${JSON.stringify(projectName)}: an AI support agent that answers this product's customers, plus the board where their problems and requests become work. ` +
    "The board holds private tickets created from support chats (bugs and account issues the agent or a teammate escalated) alongside feedback and feature requests that customers vote on. " +
    "Use get_project_overview first to see what's inside, then list_feedback to browse; sort by votes to see what customers ask for most. " +
    "When a task came from a support chat, its customer is waiting on the fix: treat it as higher priority than an idea with the same votes unless the user says otherwise. " +
    (actor
      ? `Authenticated teammate: ${JSON.stringify({ id: actor.id, name: actor.name, role: actor.role })}. Personal credentials use this teammate's name for comments; author_name cannot impersonate another person. New tasks default to this teammate and list_feedback defaults to their tasks. Set assignee_id=all to browse the entire project, me to filter or assign to yourself, or a teammate id to assign work; null means unassigned. Before taking work, read its assignment and do not take over another teammate's task without instruction. Creating boards and columns requires owner or admin access. `
      : "This is a legacy shared project key. It does not identify an individual teammate. Use personal keys for named comments, personal task lists, and independent key revocation. ") +
    MCP_TASK_WORKFLOW + " " +
    "Keep agent work internal: create_feedback defaults to internal=true (Dev-only, hidden from the public widget), " +
    "and create_board gives you a separate workspace without touching the main board. " +
    "Attach labels with create_feedback/update_feedback (they're created automatically from a name), " +
    "and give create_board a filters object (labels, type, or a creation-date range) for a board that only shows a slice of the inbox. " +
    "The main board never takes filters, it always shows everything.";
}
