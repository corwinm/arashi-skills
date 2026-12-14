# Workflow Catalog

Choose the goal first, then open the linked command family for syntax and precedence. Installed help remains authoritative.

## Configured workflow

Prefer configured mode whenever the project needs shared project policy, child repositories, groups, hooks, or coordinated commands. Personal create/switch/editor defaults and worktree location/naming may instead live in `~/.arashi/config.json` and apply to either mode. Use ordinary `aw init`; a single-repository project may still benefit from configuration.

1. Initialize only when configuration is absent:

   ```bash
   aw init
   ```

2. Diagnose the initialized workspace before changing state:

   ```bash
   aw doctor --json
   aw status
   ```

3. Inspect the effective repository set. Apply `--group` or `--only` before a mutating, expensive, network-heavy, or long-running command unless every managed repository was explicitly requested.
4. Create one coordinated branch without user-facing launch during unattended work:

   ```bash
   aw create feature/skill-integration --no-launch --no-switch
   ```

   Configured repositories may copy independent local files or symlink intentionally shared state from their canonical Git primary checkout before repository post-create; see [Repository Worktree File Materialization](commands/create.md#repository-worktree-file-materialization).

5. Verify the resulting worktrees with `aw status`, then use the paths reported by `aw status` to run project-local validation. When configured child repositories exist, `aw exec` may run repeated non-interactive validation with the same selector scope.

Completion means the expected configured worktree exists in each selected repository, the original worktree changes were preserved or deliberately moved, and status/validation succeeds. See [Workspace commands](commands/workspace.md), [Create commands](commands/create.md), and [Automation commands](commands/automation.md).

### Optional T3 task handoff

When the initiating conversation must remain in main while work starts in a new T3 Code thread, prepare a self-contained task and use the configured create integration:

```bash
aw create feature/skill-integration --t3 --prompt-file task.md
```

This runs on the repository/T3 host, uses the exact created parent checkout or standalone worktree, defaults explicitly to full access, and opens no host UI by default. Use `--t3-open` only on explicit request. Inspect receipts with `aw doctor --t3-handoffs --path /path/to/checkout`. Report the returned workspace, permission, environment, project, thread, dispatch, and UI outcomes; the user follows the hosted link or selects the thread in a connected desktop or mobile client. Preserve the created workspace after handoff failure and follow the safe-retry versus reconciliation result. See [Start a T3 Code task](commands/create.md#start-a-t3-code-task-in-the-exact-coordinated-workspace).

## Standalone Repository Workflow

Use standalone mode only for ad hoc work in an unconfigured non-bare Git project. It does not create or persist workspace `.arashi` configuration, but it consumes an existing personal `~/.arashi/config.json`.

1. Confirm whether the current checkout is the main worktree or a linked worktree.
2. Preview the exact destination and ignore status:

   ```bash
   aw init --zero-config --dry-run
   ```

3. Bootstrap only after the plan is acceptable:

   ```bash
   aw init --zero-config
   ```

4. Create and inspect the ad hoc worktree:

   ```bash
   aw create feature/skill-integration --no-launch --no-switch
   aw status
   ```

Without a personal override, standalone worktrees use `.worktrees/<branch>` and bootstrap appends the literal `.worktrees/` rule when needed. A relative user `worktreesDir` anchors at the Git primary worktree; a shared absolute root receives a repository name plus stable eight-character path hash. Main and linked invocations therefore agree. Passive discovery does not repair ignore coverage. For a custom in-repository root, bootstrap appends the effective repository-relative directory rule; external roots require no ignore rule. It must not edit tracked `.gitignore`, global Git configuration, workspace config, or user config automatically.

Before relying on defaults, inspect the exact field-level merge and source:

```bash
aw config effective --json
```

Precedence is explicit CLI, explicit workspace field, user field, then built-in. Explicit `false` and `none` remain overrides. User configuration requires `version: "1.0.0"`, accepts only personal defaults plus `worktreesDir` and `worktreeNaming`, and never owns repositories, groups, base branches, materialization, or hooks.

Configured-only repository coordination such as child `add`, `clone`, `pull`, `push`, `sync`, and `exec` remains unavailable. Adopt ordinary `aw init` when those capabilities, groups, shared project paths, or local hooks are required. Full boundaries and recovery are owned by [Workspace commands](commands/workspace.md).

## Inspect or update selected repositories

Use [Automation commands](commands/automation.md) for selector normalization, groups, JSON envelopes, handoffs, and coordinated push behavior.

```bash
aw status --group docs
aw exec --group docs -- git status --short
aw pull --group docs
aw push --group docs --dry-run
```

For broad mutation, preview when supported and preserve the identical selectors from inspection through execution. Completion means each selected repository has an explicit success, skip, or actionable failure outcome; an unselected repository is untouched.

## Create from a coordinated base

Use [Create commands](commands/create.md) when a follow-up coordinated target needs an explicit ancestry policy. Each selected repository resolves its independent effective base from root/meta/child configuration or one-off `--base` and `--repo-base` overrides.

```bash
aw create feature/docs --base feature/platform \
  --repo-base docs=docs/integration \
  --group docs --no-launch --no-switch
```

Resolve every selected repository before mutation. Reused targets remain unchanged and are not claimed to descend from the effective base. A coordinated clone also stays on the coordinated target branch; its effective base only seeds that target when missing. If compatible work began in the wrong workspace, use the documented `aw move` recovery only after the target exists and is clean.

## Switch or launch interactively

For a human-facing selection, start with:

```bash
aw switch feature/skill-integration
```

The primary behavior owner is [Switch and launch](commands/switch-and-launch.md). It covers configured mode, one-shot overrides, tmux, sesh, Herdr, cmux, managed Kitty, editor launch, tab disposition, prerequisites, and no-fallback failures.

Inside a positively detected Kitty terminal, automatic switch and post-create launch use the same managed flow after higher-precedence tmux, Herdr, cmux, and integrated IDE contexts. Kitty 0.43+ and permitted remote control are prerequisites. Arashi derives a stable identity from the canonical worktree path, keeps a readable session label, and focuses the one live window with the exact Arashi-managed marker and canonical cwd. It creates a session-backed tab only when no exact match exists.

Managed Kitty is auto-detected only. Failure reports `LAUNCH_FAILED`, does not fall back, and preserves every successfully created worktree. The integration is live-only: it does not create or modify `.kitty-session` files, restore sessions, or clean up automatically. `aw remove` does not close Kitty windows or sessions.

Use [Session shortcuts](session-shortcuts.md) when composing navigation with fzf, tmux, sesh, or Rex sessions and tabs. Session shortcuts do not replace command semantics.

## Finish, remove, or recover

For a configured coordinated workspace being retired, assess completion with `aw finish` before cleanup. If only removal is intended, use `aw remove`; it does not assess completion. Preview the chosen operation's scope first:

```bash
aw finish feature/skill-integration --dry-run
# removal without completion assessment
aw remove feature/skill-integration --dry-run
```

Use [Finish, remove, and maintenance](commands/remove-and-maintenance.md) for finish assessment, remove/prune behavior, and consent requirements; [Hooks](hooks.md) covers lifecycle order. A failing pre-remove hook stops destructive mutation; post-remove reports cleanup after attempted removal. Do not prune or remove unrelated worktrees while recovering one target.

## Completion handoff

Before handing work to another user or agent:

1. Run `aw status` or `aw doctor --json`.
2. Use paths reported by `aw status` for project-local validation. When configured child repositories exist, `aw exec` may run repeated validation with the same inspected selector.
3. Record created/reused/skipped/failed repositories and any preserved worktrees.
4. Use `aw handoff` when a structured workspace report is useful.

A workflow is complete only when its selected repository set, worktree outcome, validation state, and any required manual recovery are explicit.
