# Session Shortcuts

Compose navigation around Arashi; do not duplicate command semantics here. See [Switch and launch](commands/switch-and-launch.md) for precedence, launch capability, JSON refusal, and failure behavior.

## Prerequisites

Shortcuts are optional:

- `fzf` for fuzzy selection
- tmux for `--tmux` or sesh-managed tmux navigation
- `sesh` for `--sesh`
- the selected editor, Herdr, or other launcher only when explicitly requested

Verify the integration you intend to use rather than requiring every optional tool.

## Safe selection

Inspect before opening a target:

```bash
aw list
aw status
```

When duplicate branch names exist, prefer an exact path. Do not build a shortcut that converts untrusted labels or paths into shell source.

## Arashi-managed launch

Use one explicit mode per shortcut:

```bash
# canonical automatic selection
aw switch feature-auth

# force automatic launch while preserving a configured explicit launcher
aw switch --launch feature-auth

# bypass configured sesh/Herdr/Rex without independently forcing launch
aw switch --ignore-configured-launcher feature-auth

# force generic automatic launch
aw switch --launch --ignore-configured-launcher feature-auth
```

The detailed resolver and no-fallback policy live in [Switch and launch](commands/switch-and-launch.md).

## Rex sessions

```bash
aw switch feature-auth --rex
aw create feature-search --rex
```

Each deliberate launch creates a fresh session at the selected or primary worktree. Keep the source session intact. No tmux or sesh is needed. Use a live Rex pane with a verified owner or matching full `REX_CLIENT` app ID. Never guess a client from attachment or change Remote Control settings. If selection fails, select the reported full ID manually or retry only the printed selection command. Inspect existing sessions before retrying uncertain creation.

## Rex tabs

Run inside a Rex pane. Rex supplies `rex` on the pane’s PATH, so an outer shell may lack the command.

```bash
command -v rex
rex --autostart=false session inspect "$REX_BLOCK" --json

# Existing worktree
aw switch feature-auth --tab

# New worktree
aw create feature-search --tab
```

Check for `TERM_PROGRAM=rex` and the full live `REX_BLOCK` supplied by Rex. If either is missing or stale, open a fresh Rex pane and preserve its inherited PATH. Never substitute a session label or guess from focus. The new Rex window is a focused tab in the invoking session. Nested tmux and explicit launcher choices take precedence. Use `--rex --tab` to force a native tab even inside tmux without app control. Check existing tabs and `aw list` before retrying an unconfirmed launch.

## sesh in local Rex

Use `aw switch feature-auth --sesh` or `aw create feature-search --sesh` with sesh 2.36+ (2.x), a live Rex pane, the Rex CLI and Remote Control. The same rules apply to `defaults.switch.mode` and `defaults.create.launch` set to `sesh`. Nested tmux wins. Check for conflicting multiplexer pins. Never change permissions or settings automatically. Use local sessions only. Use `--rex --tab` to target Rex explicitly. Bare `--tab` opens a tmux window inside tmux and can select Rex automatically outside tmux with `TERM_PROGRAM=rex`. Explicit `--sesh --tab` outside tmux in Rex is unsupported.

Check `rex ls --json` when paths collide or creation is uncertain. After display failure, preserve worktrees and select the reported session ID manually or use the selection-only command. Never retry creation automatically. See the [sesh guide](https://arashi.haphazard.dev/workflows/sesh/).

## tmux and sesh

```bash
# explicit plain tmux for one switch
aw switch --tmux feature-auth

# create and launch the primary target in tmux
aw create feature-auth --tmux

# use sesh inside tmux
aw switch --sesh
```

`--tmux` is per-invocation. It requires an active tmux client or session: `TMUX` must be non-empty after trimming. Missing context or process failure does not fall back to another launcher. Use `--sesh` only when sesh is installed and the invocation is eligible.

## Fuzzy picker composition

Keep the picker and execution separate so the selected path remains data:

```bash
# Step 1: select and review the printed path; do not execute it as shell text.
aw list | fzf

# Step 2: copy the reviewed exact path into a separate quoted command.
aw switch --path "/exact/reviewed/worktree/path"
```

Default `aw list` output is the pipe-friendly path surface, so this composition requires only the conditional `fzf` integration. Keep selection and execution separate, quote the reviewed path, and never evaluate it as shell code.

## Completion criteria

A shortcut succeeds when it selects the intended exact worktree, invokes one documented Arashi mode, and either opens/focuses that target or returns an actionable failure without trying another launcher. It must not mutate Git state, rewrite user launcher configuration, or persist one-shot launch flags.

## T3 Code desktop

Set `defaults.create.launch` and `defaults.switch.mode` to `"t3"` to open checkouts in the running desktop app with `t3 app <path>`. Arashi looks on PATH and in `~/.t3/bin`. Reserve `--t3 "task"` for an explicit agent handoff. Use `--no-launch` on create or `--cd` on switch to bypass the desktop default.
