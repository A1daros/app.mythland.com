---
description: Write a Conventional Commits message for the current changes
argument-hint: '[optional hint about the change]'
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*)
---

## Context

- Current branch: !`git branch --show-current`
- Status: !`git status --short`
- Staged changes: !`git diff --cached --stat`
- Unstaged changes: !`git diff --stat`
- Recent commits (for style): !`git log --oneline -10`

User hint (may be empty): $ARGUMENTS

## Task

Write a commit message for the changes above. Read the actual diff (`git diff --cached`, or `git diff` if nothing is staged) before writing it. If there are no changes, say so and stop.

Do **not** run `git commit`, `git add` or `git push`. Only output the message. Commit only if the user explicitly asks for it in their request.

## Commit message rules

- Format: a `<type>: <subject>` line, a blank line, then a body of 2–5 short bullets. GitHub puts the body into the squash commit description on `main`.
- Body: one `- ` bullet per meaningful change, English, imperative mood, one line each (at most 72 characters), no trailing period. Not a file-by-file list. Skip the body only when the subject already says everything.
- Allowed types (Conventional Commits):
  - `feat`: new functionality
  - `fix`: bug fix
  - `docs`: documentation only (including `CLAUDE.md` and command files)
  - `refactor`: code change that neither adds a feature nor fixes a bug
  - `test`: adding or changing tests
  - `chore`: tooling, dependencies, config, maintenance
  - `ci`: GitHub Actions workflows
  - `style`: formatting only, no behavior change (not SCSS work; styling a component is `feat` or `fix`)
- Subject: English, imperative mood ("add", not "added"), lowercase after the colon, no trailing period, at most 72 characters.
- Example:

  ```
  feat: add product card component

  - Show price, old price and availability
  - Add favorite and cart buttons
  ```

- If the changes clearly mix unrelated work, say so and suggest splitting them into several commits, with a message for each.

## Output

Print the message in a code block so it can be copied as is, then one short line on why you chose that type.
