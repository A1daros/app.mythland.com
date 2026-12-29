---
description: Write a pull request title and description for the current branch
argument-hint: '[optional base branch (default: main) or a hint about the PR]'
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*), Bash(git rev-parse:*), Bash(git merge-base:*)
---

## Context

- Current branch: !`git branch --show-current`
- Commits on this branch not in main: !`git log --oneline main..HEAD`
- Files changed vs main: !`git diff --stat main...HEAD`
- Uncommitted changes: !`git status --short`

User input (may be empty): $ARGUMENTS

If the user input names a base branch, compare against it instead of `main`.

## Task

Write a pull request title and description for this branch.

1. Read the full diff against the base (`git diff main...HEAD`) and the commit messages (`git log main..HEAD`), not just the stats.
2. Use `CLAUDE.md` for project context (structure, rules, product scope) when it helps explain why a change was made.
3. If there are uncommitted changes, say so at the top of your answer: they are not part of the PR until committed. Do not include them in the description.
4. If the branch has no commits ahead of the base, say so and stop.
5. Fill the checklist from the checks already run during the work (see "Checks" below). Do not run them again.

Do **not** run `git push`, `gh pr create` or any command that changes the repository or GitHub. Only output the text. Create the PR only if the user explicitly asks for it in their request.

## Title rules

- Same format as the first line of commit messages (see `.claude/commands/commit-msg.md`): `<type>: <subject>`, English, imperative, lowercase after the colon, no trailing period, at most 72 characters.
- Choose the type that describes the PR as a whole.

## Description template

Write the description in English, in this structure. Omit a section only if it truly does not apply. Add the Screenshots section only when it is needed (see "Screenshots" below).

```markdown
## Summary

<1–3 sentences: what this PR does and why.>

## Changes

- <grouped, meaningful changes; not a file-by-file list>

## How to test

1. <steps a reviewer can follow, including commands and URLs/routes to open>

## Notes

<follow-ups, known limitations, decisions worth discussing, breaking changes, new env variables or dependencies>

## Checklist

- [x] `npm run format:check` passes
- [x] `npm run lint` passes
- [x] `npm run lint:styles` passes
- [x] `npm run build` passes
- [x] `npm run test` passes
- [x] Tests added or updated where it makes sense
- [x] `CLAUDE.md` updated if rules or structure changed

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## Screenshots

Leave the Screenshots section out by default. Add it between "How to test" and "Notes" only in one of these cases:

- The page was opened in a browser during this work (a local check). List what was checked: route, screen width, state. If screenshots were saved, give their full paths above the description, outside the code block, so the author can attach them.
- The reviewer cannot judge the change without an image, for example a redesign that needs a before/after comparison. Say exactly which images to add.

Never write an empty placeholder such as "add screenshots here".

## Checks

Do **not** run the check scripts here. CLAUDE.md requires running every check (`format:check`, `lint`, `lint:styles`, `test`, `build`) at the end of each piece of work and reporting the results. Reuse those results from this conversation. List only the scripts that exist in `package.json`.

- Tick a script's box (`[x]`) if, in this conversation, it was run after the last code change on this branch and passed.
- If it was run and failed, leave it unticked, append `— fails` to the line, and summarize the errors at the top of your answer (outside the description).
- If there is no such result (for example, a new session, or files changed after the last run), leave it unticked, append `— not verified`, and say at the top of your answer which checks to run before opening the PR.
- If there are uncommitted changes, say so at the top: they are not part of the PR.
- "Tests added or updated": tick it if the diff adds or updates tests for changed logic, data handling or component behavior. If the PR has nothing that needs tests (config, styles, static markup, docs), replace the line with `- [x] No tests needed: <short reason>`.
- "`CLAUDE.md` updated": tick it if the diff changes `CLAUDE.md`. If rules or structure did not change, replace the line with `- [x] No rule or structure changes`. If they changed but `CLAUDE.md` did not, leave it unticked and point that out.
- Never tick a box you have not verified.

## Output

Print the title on its own line, then the description in a single code block so it can be copied as is.
