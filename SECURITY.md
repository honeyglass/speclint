# Security

speclint follows the shared rules of the organization honeyglass against supply chain attacks; they
stand in [honeyglass/actions' SECURITY.md](https://github.com/honeyglass/actions/blob/main/SECURITY.md).
This file names only what speclint adds to them or sets in more detail, and what is left to you.

## Report a vulnerability

Do not open an issue for a vulnerability. Report it in private, through
[the form of this repository](https://github.com/honeyglass/speclint/security/advisories/new).
Only you and the people who maintain the repository see the report until the fix is published.

## What speclint adds

"Organization" in the column "Set in" means a setting of honeyglass on GitHub, which the program
[organization](https://github.com/honeyglass/actions/tree/main/organization) writes. The supply
check is an [action of honeyglass/actions](https://github.com/honeyglass/actions/tree/main/supply-check).

### The code you install

| Rule | Protects against | Set in |
| :--- | :--- | :--- |
| Before a commit, `pnpm test` fails when `dist/` differs from a fresh build | code in `dist/`, which your project runs, that the source a reviewer reads does not hold | `tests/api/build.api.spec.ts` |
| CI builds `dist/` again and fails when `git status --ignored` then names a file of it; the build overwrites `dist/`, so `pnpm test` after it compares no text of the commit | a commit whose `dist/` is not the build of its source | `ci.yml` |
| `pnpm test` fails when the files of `dist/` that pnpm packs differ from the build by one file | a file of the build that `.gitignore`, `.npmignore` or `files` in `package.json` keeps from you | `tests/api/build.api.spec.ts` |
| `pnpm test` fails when the repository tracks a `.gitattributes` file | a download from GitHub whose files differ from the files in the repository | `tests/api/build.api.spec.ts` |

### The supply check and the pins

| Rule | Protects against | Set in |
| :--- | :--- | :--- |
| Every CI run starts with the supply check, before any dependency is installed | an install that fetches or runs what nobody approved | `ci.yml` |
| A dependency passes only from the npm registry, from a folder speclint tracks, or from a git repository the check lists for speclint, at a pinned commit and under the package name bound to it | code from a source nobody listed | supply check |
| A pnpm setting passes only as the template sets it; a pnpmfile, a `.npmrc` key and a tracked path in a `node_modules` folder never pass | a setting or a file that weakens the install | supply check |
| After the install the supply check runs again and fails on a symlink that leads out of the checkout | a package that links to files outside the checkout | `ci.yml` |
| No program code is copied into speclint; the icons in `brand/icons/` are copied from Lucide with their license | code whose origin nobody can see | your own rule: no check holds it |
| Everything else taken from elsewhere is named by its pin, never copied | code whose origin nobody can see | the author's rule |
| pnpm comes through Corepack alone, which refuses a download whose sha512 differs | an action that installs pnpm by its version and drops the hash | `package.json`, `ci.yml` |
| The pinned sha512 of pnpm was checked against the integrity record the npm registry keeps for that version | a pin that holds the hash of another download | `package.json` |

### The install

| Rule | Protects against | Set in |
| :--- | :--- | :--- |
| `minimumReleaseAge: 4320`: pnpm resolves no version from the npm registry younger than three days; a `github:` package and an action are held by their commit id alone | a compromised release, which is usually found within hours | `pnpm-workspace.yaml` |
| `allowBuilds: {}` and `strictDepBuilds: true`: no dependency runs an install script, with no exception, and one that would fails the install | code that runs during the install | `pnpm-workspace.yaml` |
| `blockExoticSubdeps: true`: only a package named in `package.json` may come from git or a tarball URL | a package deep in the tree that fetches code from a host nobody chose | `pnpm-workspace.yaml` |
| `trustPolicy: no-downgrade`: a version with weaker proof of its origin than the versions before it fails the install | a release published with a stolen npm token | `pnpm-workspace.yaml` |
| `ignorePnpmfile: true`: pnpm loads no `.pnpmfile.cjs`, and the supply check refuses a `pnpm-workspace.yaml` without this line | code of a pnpmfile, which would run at every install | `pnpm-workspace.yaml` |

### Tokens, `main` and tags

| Rule | Protects against | Set in |
| :--- | :--- | :--- |
| A workflow token can only read by default, and no repository can choose write | a workflow without a `permissions` line whose token could write | organization |
| The job `check` only reads; `find` and `rerun-active` hold no right beyond `Metadata: read` | a job with more rights than it needs | the Dependabot workflows |
| The job `rerun`, the only one with `actions: write`, also holds `pull-requests: read` and runs no npm code | npm code that cancels or deletes runs, or starts or turns off workflows | `dependabot-rerun.yml` |
| `CLAUDE_CODE_OAUTH_TOKEN` and `ANTHROPIC_API_KEY` stay out of GitHub, as CI makes no model call | a stolen token, as each is valid for a year or more | workflows |
| A workflow that must open a pull request uses a GitHub App of its own, whose key is shared with speclint only | a stolen key that opens a pull request in another repository | the author's rule |
| Only an organization admin force-pushes or deletes `main`, or creates, moves or deletes a tag | a stolen token that puts other code where a workflow pins it | organization |
| `main` takes a commit only after the check `checks (ubuntu-latest)` passed, from the merge app too; only an organization admin bypasses this | a commit that CI did not pass | this repository's ruleset `main: required checks` |

### Dependabot's pull requests

| Rule | Protects against | Set in |
| :--- | :--- | :--- |
| Dependabot proposes version updates weekly, and only of releases at least three days old | a pin that no longer gets its fixes, and a compromised release | `dependabot.yml` |
| A security update waits for neither the week nor the three days, and may be a major version; only npm packages get one, as GitHub raises no alert for an action pinned by commit id | a fix that waits for the weekly update | organization |
| A daily run repeats the failed CI of such a pull request once, after the three days, and then the merge check | a fix that stays open because CI refused it while it was too young | `dependabot-rerun.yml` |
| The job `rerun-active` fails on a Dependabot pull request while the daily run is off; it gets no secret and runs `gh` alone, with no npm code | a daily run that GitHub turned off unseen, after 60 days without activity | `dependabot-rerun-active.yml` |
| The Dependabot workflows are those of honeyglass/actions for the repository's visibility, byte for byte, at the one commit they pin | a changed workflow that merges by other rules | supply check |

### What merges by itself

| Rule | Protects against | Set in |
| :--- | :--- | :--- |
| Dependabot opened the pull request and pushed its one verified commit, and every required check passed, the supply check among them | another person's change that merges unseen | dependabot-auto-merge |
| An update of npm packages changes only `pnpm-lock.yaml` and, in `package.json`, the versions of dependencies the lockfile records | another change that comes along with an update | dependabot-auto-merge |
| A direct dependency, one `package.json` names, moves only a minor or patch version, from a release to a release; 0.3.1 to 0.4.0 counts as larger | a larger move that nobody read | dependabot-auto-merge |
| A package that another package brings along may make a larger move, such as a major version, or be new, only when each package that brings it moves a minor or patch version or passes by this same rule | a package that no allowed update brings | dependabot-auto-merge |
| The npm registry serves every version new to the lockfile with the integrity hash the lockfile records | a replaced package | dependabot-auto-merge |
| Every version new to the lockfile has been public for 14 days or has a known origin | a fresh release from someone the lockfile never trusted | dependabot-auto-merge |
| Known origin of a package the lockfile held: its publisher also published a held version; where held versions have provenance, the new one names the same repository as the nearest of them | a release from a new publisher or another source | dependabot-auto-merge |
| Known origin of a new package: all its maintainers also maintain each package that brings it; the provenance of the new version and of each version that brings it names the same repository, or none of them has any | a new package from a stranger | dependabot-auto-merge |
| The job `check` runs the npm code with a read-only token and no secret; the job `merge` holds the merge app's key on a machine where no npm code ran, and merges with `gh` alone the commit `check` judged | npm code that reads the key, or a commit nobody judged | `dependabot-auto-merge.yml` |
| The key is a Dependabot secret, which only a workflow Dependabot starts can read | another workflow that reads the key | organization |
| Neither job checks out or runs code of the pull request; the app's token writes only this repository's contents and pull requests, after the checks passed, and is revoked when the job ends | a pull request that uses the key or the token | dependabot-auto-merge |

Provenance is the npm registry's record of the repository a version was built from. The merge app is
the GitHub App honeyglass-dependabot-auto-merge. The
[reference of dependabot-auto-merge](https://github.com/honeyglass/actions/blob/main/dependabot-auto-merge/REFERENCE.md)
lists every case.

## Before you install

speclint is not on npm. Install it from GitHub pinned to a full 40-character commit id, as the
[README](README.md#install-it) shows: a branch or a tag can be moved to other code, a commit id
cannot. Your project runs the `dist/` of that commit, with no build step.

## What you check yourself

| What you do | Why |
| :--- | :--- |
| Judge every Dependabot pull request that stays open | a larger move of a direct dependency, an update of an action in a workflow file, and a version younger than 14 days without a known origin wait for you |
| Raise the major version of a direct dependency by hand | Dependabot's version updates propose none, and none merges by itself |
| Let an agent edit files only where it may also run code. Read a change to `eslint.config.ts`, or to what it imports, that came from elsewhere before an agent edits | after every `Edit` or `Write` of Claude Code, the hook in `.claude/settings.json` runs ESLint with the project's own config. A change an agent makes to that config, or to what it imports, runs right after that edit, before a person has seen it; a change from elsewhere runs at the agent's next edit. A rule the project switches on may load more files from the folder of the linted file |

What you check for the shared rules stands in
[honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.md#what-you-check-yourself).

## When you add something

For a package or a workflow, follow the shared rules in
[honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.md#when-you-write-a-workflow).
