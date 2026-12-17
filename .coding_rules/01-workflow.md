# Workflow Rules

- Ship in vertical slices with clear boundaries and small, reviewable diffs.
- Build public SEO pages first, then authenticated product flows.
- Prefer server-rendered pages and Datastar partials over UI JSON endpoints.
- Keep TypeScript minimal and scoped to interaction-heavy components only.
- Keep business logic in backend services, not in templates.
- Keep commits focused and tied to one feature or fix.
- Write commit messages that explain what the change does (and why when helpful); avoid vague wording and tool-signature fluff.
- Never include AI/tool attribution in commits, including message text or trailers (for example, `--trailer "Made-with: Cursor"`).
- Update API spec when integration/system APIs change.
- Do not add process-heavy checklists unless explicitly requested.
