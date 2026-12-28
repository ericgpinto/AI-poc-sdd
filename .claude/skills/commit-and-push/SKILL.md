---
name: commit-and-push
description: "Commit finished work with Conventional Commits 1.0.0 messages, merge the current branch into main and push safely to the remote. Use when the user asks to commit, push, ship, send up, save or publish completed changes to the remote, including informal phrasing (\"commita isso\", \"sobe isso\", \"manda pro remoto\", \"ship it\", \"send it up\") in any language. Do not use for questions about Git, for explaining commands, or while the implementation is still in progress. The executar-task and executar-qa skills call it when a task or bug fix is done, and that call counts as the request. Otherwise, if work is finished but the user has not asked to push, offer once; never push on your own."
---

# Commit and Push

Commit finished work as clean Conventional Commits on its own branch, merge that branch into `main` and push, without risking the user's history. **Always merge the current branch into `main`, then push**: in this project, task branches exist only to keep a history, so there is no pull request or review gate. Run the steps in order. Stop and report whenever a step says so: a pause costs little, a bad push is hard to undo.

## 1. Inspect

Run `git status`, `git diff`, `git diff --staged`, `git branch --show-current`, `git remote -v` and `git log --oneline -10`. Untracked files appear in `git status`; read the ones you intend to commit.

If there is nothing to commit, run `git log @{u}..HEAD` (or `git log origin/<branch>..HEAD`) to find unpushed commits, and `git log main..HEAD` to find unmerged ones. If there are any of either, go to step 8. If not, say there is nothing to do and stop.

## 2. Follow the repository

Read `CONTRIBUTING*`, `commitlint.config.*` or the `commitlint` key in `package.json`, `.husky/`, `.git/hooks/` and any commit rules in `CLAUDE.md`. Repository rules override this skill: allowed types and scopes, header length, language, required trailers, branch naming. Mention the override in the report.

## 3. Check the branch

Each task or bug fix has its own branch: `feature/nome_task`, or `fix/nome_bug` for a bug fix. Use lowercase, no accents, words joined by `_` (e.g. `fix/arredondamento_da_taxa`). Work that is not a bug fix uses `feature/`.

Never commit directly on the default branch (`git symbolic-ref refs/remotes/origin/HEAD`, else `main`/`master`): it receives work only through the merge in step 8, so the history of each task stays visible. If you are on it, or on a detached HEAD, create the branch with `git switch -c` before committing.

## 4. Check the content

Read the diff for anything that should not be published:
- Secrets: API keys, tokens, passwords, private keys, connection strings, `.env` files.
- Large binaries, build output, dependency folders, logs, editor files.
- Debug code: `console.log`, `System.out`, `debugger`, leftover `TODO` hacks, commented-out blocks.
- Changes unrelated to the task.

Secrets are the hard stop: a pushed secret is compromised even if the commit is deleted later. On any finding, stop, name the file and line (never print the secret value) and ask. Do not commit it yet, and do not fix it silently.

## 5. Verify

Run what the project already has: tests, linter, type-check, build (check `CLAUDE.md`, `package.json`, `Makefile`, `build.gradle`). Run each tool from its own directory in multi-project repos. If something fails, stop and report the output; do not commit broken work or weaken a test to pass. If a check cannot run (missing tool, no config), say so in the report instead of skipping it quietly.

## 6. Group

One commit = one logical change that could be reverted alone. If the diff mixes concerns (a fix plus a refactor, code plus unrelated docs), split it. Stage by explicit path, or by hunk with `git add -p`. Never `git add -A` or `git add .`: they sweep in the files step 4 was meant to catch. Check `git diff --staged` before each commit.

## 7. Write the message

```
<type>[optional scope][!]: <description>

[optional body]

[optional footers]
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. `feat` and `fix` drive versioning, so choose them only when behavior changes for users.
- Description: imperative mood ("add", not "added"), lowercase start, no trailing period, header ideally under 72 characters.
- Body: explain why the change was made and any non-obvious tradeoff. The diff already shows what changed, so never list files.
- Breaking change: add `!` after the type or scope and/or a `BREAKING CHANGE: <what breaks and how to migrate>` footer.
- Issues: add `Refs #n` or `Closes #n` only if the user or the branch/context gave the number. Never invent one.
- Append any attribution trailer the environment or repository requires.
- Pass multi-line messages with several `-m` flags or a heredoc.
- Commit without `--no-verify`. If a hook fails, fix the cause or report it; if the hook rewrote files, re-stage them and make a new commit.

## 8. Merge into main

Always do this, without asking. `<branch>` is the branch you committed on; `main` stands for the default branch.

1. `git switch main`, then `git pull --ff-only`. If local `main` has diverged from the remote, stop and ask.
2. `git merge --no-ff --no-commit <branch>`. `--no-ff` keeps the task visible in the history. On conflicts, run `git merge --abort`, then stop and ask.
3. If `main` had commits that the branch did not (`git log <branch>..main`), run the checks from step 5 on the merged result. If they fail, run `git merge --abort`, then stop and report.
4. `git commit --no-edit`, adding the attribution trailer if one is required.

## 9. Push

Push `main` with `git push origin main`, then push the task branch with `git push -u origin <branch>` to keep it on the remote. Do not delete the branch. Push only to the remote the repo already uses.

If `main` is rejected as non-fast-forward: `git pull --no-rebase origin main`, re-run the checks from step 5 and push again. On conflicts, run `git merge --abort`, then stop and ask. Other rejections (permissions, protected branch, hook) are reported, not worked around.

## 10. Report

Give the branch, each commit as `<short hash> <header>`, the merge commit on `main`, the checks run and their result (or why they did not run), whether each push succeeded, and anything left uncommitted or deliberately excluded.

## Safety rules

Without explicit approval from the user, never: force push (including `--force-with-lease`), rewrite published history (`rebase`, `amend`, `reset` on pushed commits), skip hooks (`--no-verify`), change Git config, or discard changes (`reset --hard`, `checkout .`, `clean`, `stash drop`). These can destroy work that exists nowhere else. Approval for one action does not extend to the next.

## Examples

Good:

```
fix: round fee to two decimal places
```

```
feat(dashboard): add monthly balance summary

Users could only see the current balance, so they had no way to compare
months. The summary aggregates in the database to keep the page fast.

Refs #42
```

```
feat(api)!: replace amount string with a money object

Amounts were sent as strings with no currency, which made multi-currency
support impossible.

BREAKING CHANGE: `amount` in transaction responses is now
`{ "value": "10.00", "currency": "BRL" }`. Clients must read `amount.value`.
```

Bad, with corrections:

- `Fixed stuff.` → `fix(auth): reject expired refresh tokens` (vague, past tense, trailing period, no type).
- `feat: add TransactionService.java, update pom.xml, change tests` → `feat(transactions): register expenses` plus a body on why (lists files instead of intent; mixes build changes with a feature, so split).
