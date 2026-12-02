# CI/CD Guide

## Overview

usaKi uses calendar versions: `YY.MAJOR.MINOR.PATCH[suffix]`, for example `26.0.1.0`. The CI comes from kTemplate `v0.1.1`.
The `ktemplate.json` file holds the settings. GitHub Actions check each PR, make a branch for each started issue and lint the PR text.
A person pushes a release tag. A workflow then makes the GitHub Release.

## Workflows

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `ci.yml` | PR to `main`, push to `main`, merge group | The `checks` job. It checks the PR title, the branch name and the workflow files with `actionlint` |
| `ste-lint.yml` | PR opened, edited or updated | Runs kilint on the PR title, the PR body, each commit message and each changed Markdown file |
| `release.yml` | Push of a calver tag | Makes the GitHub Release from the commits with `git-cliff` |
| `issue-branch-handler.yml` | Issue labelled or closed | Makes the branch and the draft PR. It starts when the issue has the `start` label and a type label |

kTemplate owns these four workflows. Run `npx github:Kiriketsuki/kTemplate#v0.1.1 sync` to refresh them. Do not edit them by hand.
`ci.run` in `ktemplate.json` is empty, so `checks` does not run the app tests. Run them on your machine. See `AGENTS.md`.

## Version

The git tag holds the version. No `VERSION` file exists. The Cargo and `package.json` versions are not the release version.

| Commit type | Bump |
|-------------|------|
| `epic:`, `saga:`, `type!:` or a `BREAKING CHANGE:` footer | `YY.MAJOR+1.0.0` |
| `feat:` | `YY.MAJOR.MINOR+1.0` |
| `hotfix:` | a suffix: `a`, `b`, ..., `z`, `aa` |
| any other type | `YY.MAJOR.MINOR.PATCH+1` |

The highest bump of the range wins. In a new year, the version starts again at `YY.0.0.0`.

To release:

1. Merge the PRs to `main`.
2. Run `npx github:Kiriketsuki/kTemplate#v0.1.1 release --dry-run` on `main`.
3. Push the tag command that it prints.

To read the current version, run `git describe --tags --abbrev=0`.

## Branch Strategy

```
main              <- protected
release           <- old release branch, kept and unused
epic/{n}-...      <- large work units, from main
hotfix/{n}-...    <- emergency fixes, from main
bug/{n}-...       <- bug fixes, from main
feature/{n}-...   <- features, from the parent issue branch or main
task/{n}-...      <- tasks, from the parent issue branch or main
```

All PRs are squash merged. The PR title becomes the commit subject, so it must follow `<type>[(scope)]: <description>`.

## Issue Hierarchy

Issues carry one type label: `epic`, `feature`, `task`, `bug` or `hotfix`. The label sets the branch prefix.

```
Epic (epic label)
└── Feature (feature label, sub-issue of Epic)
    └── Task (task label, sub-issue of Feature)
```

To make the branch for an issue:

1. Add the type label.
2. Link the parent issue, if the issue has one. The handler reads the link once.
3. Add the `start` label.

The handler picks the base branch in this order:

1. A `Branch off: <branch>` line in the issue body, when that branch exists on `origin`.
2. The `BRANCH_BASE` repo variable.
3. The parent issue branch, for `feature` and `task`.
4. `main`.

The handler reads `main`, `master`, `none`, `n/a`, `-` and `_No response_` as no override.

## Branch Protection for main

- Require a PR before a merge, with one approval.
- Dismiss stale reviews.
- Require the status check `checks / checks`. Add `ste-lint / ste-lint` if wanted.
- Require linear history.
- Block force pushes and deletions.

## Labels

| Label | Color | Purpose |
|-------|-------|---------|
| `epic` | `#3e4b9e` | A large work unit |
| `feature` | `#a2eeef` | A feature, the PR unit |
| `task` | `#0075ca` | A task inside a feature |
| `bug` | `#d73a4a` | A bug fix |
| `hotfix` | `#b60205` | An urgent fix |
| `start` | `#0e8a16` | Starts the branch handler for an issue |

The handler also adds a PR label: `epic`, `addition`, `implementation`, `fix` or `hotfix`.
