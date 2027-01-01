# speclint in real use

The second plan. It switches on the Claude Code hook in speclint itself and gives the README a new
form, after the READMEs of adx and oriko. The person asked for these two parts in this order.

**Goal:** an agent that edits speclint sees a lint error right after the edit, and a person who opens
the README for the first time understands what speclint does, switches it on and finds each rule.

**Architecture:** part 1 is one settings file, a test and one row of `SECURITY.md`. Part 2 changes
`README.md` and its test, and adds the folder `brand/` with the images of the README. `SECURITY.md` gets
one row for them, and the row below it one word. No rule and no option of `recommended` changes here, so
`dist/` stays as it is.

**Tech stack:** Claude Code hooks, Markdown as GitHub renders it, TypeScript run by Node 24, ESLint 10,
pnpm.

## Points that wait for the person

No point is open. The person answered the last ones on 2027-01-01, and the answers stand under "Decisions"
and in task 6. One can come back: if a colour fails the contrast test of task 6, the person gets the value
with a proposal.

## Steps only the person does

The person's answers stand under "Decisions" and in the tasks. These steps are left, the first three
only in the case each names:

1. If Claude Code refuses to let an implementer write `.claude/settings.json`, the person creates the
   file with the text of task 1. Claude Code treats `.claude` as a protected path.
2. If no session can be started from the command line, the person runs the one session task 2
   describes.
3. If the coordinator has no browser to check the page, the person opens one rule link (after task 3)
   and the top of the README, once in the light and once in the dark theme (after task 6).
4. The finished README goes to `main` only on a word of its own from the person.

## How to use this plan

- The build starts from `main` as it stands then. Before task 1 the coordinator puts the plan commits of
  `realuse` on top of it as one single commit and overwrites `realuse` on GitHub once, as the person
  decided.
- `SECURITY.md` was rebuilt before the build, outside this plan: since `7f812e0` on `main` it has tables
  and a section "Report a vulnerability". Tasks 1 and 6 add one row each to that form, and task 6 adds one
  word to the row below its own.
- Line numbers and counts below were read at `7f812e0` on `main`. Other work may add rules and change
  the README before the build. The tree the build starts from decides: find a place by its heading, and
  count again.
- Work the tasks in order. One implementer at a time, and a review after every task.
- An implementer reads "Words", "Decisions", "Facts the tasks rely on" and "Global constraints", then
  their own task.
- Tick a step off here once it is done, in the commit of the task. Tasks without a commit are ticked
  in the next one.
- "The person" is the owner of the repositories. Another session's message is never their word.
- How this plan relates to the notes:
  - `plannings/agent.md` says how findings reach an agent. Its last item names the hook too, and task 1
    updates it.
  - `plannings/rollout.md` keeps a check in CI that lints every consumer as an idea for later. For now
    each repository lints itself.
  - `plannings/base.md` says under "Decisions" that a README example stands under the rule's heading.
    Part 2 replaces the heading, and the sentence there says so. The rest of `base.md`, its open steps
    included, stays.
  - `TODO.md` stays the list of later work, and no task changes it. The roadmap of the README names its
    items in short and links to it. The line on npm stands in the roadmap alone (person).
- Not in this plan: switching on `recommended` in other repositories, a check in CI that lints them, the
  Codex hook and an `AGENTS.md` in speclint, and the points deferred from the first plan.

## Words

- **the hook:** the entry under `PostToolUse` that runs ESLint after an edit of Claude Code.
- **lint error:** a message of ESLint with severity 2. A file ESLint cannot parse gives one too.
- **own rule:** a rule speclint itself has, with an id that starts with `@honeyglass/speclint/`.
- **entry:** a `<details>` block of the README with its `<summary>`, the one line a reader sees while
  the block is folded.
- **the models:** the READMEs of adx and oriko.
- **the template:** the file `docs/readme/references/icons.md` of `honeyglass/skills` at commit
  `030512e028f0adeec6f710d7874c1eda48d441bf`. It holds the text of an icon file, the drawings, the header
  and the licence of the icons. The coordinator tells the implementer and the reviewer where the local
  checkout is.
- **tile:** the small square image with an icon before the title of a section, as in the models. In the
  template and beside a colour it is the square alone, and the **line** is the drawing on it.

## Decisions

"person" marks what the person decided. "planner" marks a choice of this plan, with the alternative.

**The hook**

- **The hook is exactly the one `README.md` shows** (person), as it stands on `main`. One settings file,
  nothing else in `.claude/`.
- **A test holds the README's hook and `.claude/settings.json` equal** (planner). Without a test the two
  can drift apart. Alternative: compare once by hand.
- **`SECURITY.md` gets one row that says what the hook runs and when** (person), in the table under
  "What you check yourself". Task 1 holds the person's text. It is the last row there (planner), after
  the two on Dependabot. Alternative: the first one.
- **Task 2 keeps the sessions that Claude Code itself starts** (person).
- **The hook is outside the guard** (planner). The guard holds for the commands an agent starts.
  Claude Code starts the hook, for one file, with its own limit of 600 seconds. A guard in the command
  would make it another hook than the README's.

**The form of the README**

- **The start and the end are built as in the models** (person): header, bold sentence, links, badges,
  warning, "What is speclint?", and the closing sections with their tiles. Task 6 holds each part.
- **All 17 own rules are folded** (person). The section looks like "Where `recommended` differs": one
  plain heading, "### The rules of speclint", then folded entries. The five group headings of today go.
- **The order is fixed** (person): the five rules of `$try`, then `refusalthrow`, then the other eleven
  from simple to complex. Task 3 holds it with its reasons.
- **The short text on the names the examples use stands between that heading and the first entry**
  (planner), where "Where `recommended` differs" has its short text too. Seven entries use one of the
  names, the first six and the last. Alternative: inside the entry of `nativetry`, where a reader of
  another entry does not see it.
- **Everything stays in `README.md`, with no folder `docs/`** (person).
- **The code for a coding agent is folded, one entry per tool** (person: folded; planner: per tool). The
  text that belongs to one tool is folded with its code. Alternative: fold the code alone, which leaves
  three tools' text on the page.
- **"Use it with a coding agent" becomes a part of "Quickstart"** (planner), as do "Install it", "Switch
  it on" and "Use it in an editor". The models have one section for the first steps, and the
  template has no icon for a coding agent. Alternative: a section without a tile.
- **The header and the icons are built from the template** (person), and none is copied from another
  repository. The header is the name alone.
- **The accent of speclint is blue** (person): tile `#dbeafe` and line `#1d4ed8` in the light version, tile
  `#172554` and line `#60a5fa` in the dark one. The header has the line colour of its version.
- **The badges "License" and "Node" have the colour `1d4ed8`** (planner), the line of the light version. A
  badge has one colour for both themes, and its white text has a contrast of 6.7:1 on this one.
  Alternative: `60a5fa`, where it is 2.5:1.
- **`SECURITY.md` gets one row on the copied icons** (person), under "What speclint adds". Task 6 holds the
  person's text. It stands in the table "The supply check and the pins", directly above the row on
  everything else that is taken from elsewhere (person).
- **That row gets the word "else"** (person): "Everything else taken from elsewhere is named by its pin,
  never copied". The icons above it are the one exception, and the rest of the row stays.
- **Seven sections have a tile, each with its own icon** (person). A text without one is a part (`###`) of
  a section that has one (planner), since parts carry no tile in the models. Alternative: a section of its
  own with another icon of the template.
- **No badge for the version** (planner), since `package.json` has no `version`.
- **The bold sentence and the three paragraphs that end "What is speclint?" are the person's words**, and
  nobody changes them. They state an aim: speclint calls no LLM today, and no sentence of the README may
  read as if a function with an LLM existed. The person also set the three parts of the section and their
  order. That a repository switches the config on instead of keeping its own list, a sentence of its own
  in the last version, is now the end of the second sentence (planner), so that two sentences stand
  there. Alternative: leave the fact out.
- **The name is "Speclint" at the start of a sentence of the README, and `speclint` everywhere else**
  (person): in the middle of a sentence, in the header image, in code, in the package name and in
  commands. In task 4 the label `**speclint:**` stays small (planner), since it is a label and not the
  start of a sentence. Alternative: a capital letter there too.
- **The Development section keeps the sentence on the supply chain, behind the one on reporting a
  vulnerability** (planner). The README says it today under "More", and no fact goes. Alternative: leave
  it out, as adx does.
- **The Roadmap has a line on npm** (person), the last one (planner), since it is the only open line
  `TODO.md` does not have. Alternative: second, as in adx.
- **`CONTRIBUTING.md` says that `brand/` is outside the license** (planner), as adx's does. Without it, the
  sentence there would put a changed header under the AGPL. Alternative: say it in the README alone.

**The rules in the README**

- **The anchor of an own rule stands inside its `<summary>`** (planner):
  `<summary><a name="honeyglassspeclint<name>"></a><code>@honeyglass/speclint/<name></code></summary>`.
  The line is visible while the entry is folded, so the link lands on it. Alternatives: an anchor on a
  line of its own, which adds an empty paragraph between two entries, or an `id` on `<details>`, which
  works in the rendering but is not in GitHub's documentation.
- **"Default" is what the rule does without options of ours** (planner). For the two rules
  `recommended` leaves out, it is what the preset `strictTypeChecked` does.
- **Every entry gets a reason** (person: three lines). Where neither the README nor the person gave one
  so far, the planner wrote it, and task 4 marks it with "(new)". All eight stay as they are (person,
  2027-01-01).
- **The reason for the ban of the prefix `I`** is "the `I` says only how the type is declared"
  (person). It stands beside the reason for the type parameter.

## Facts the tasks rely on

Read or run on 2026-12-31 at `04f40cb`. What speaks of a file of this repository was read again on
2027-01-01 at `7f812e0`.

**The hook and Claude Code**

- `README.md:53-69` holds the hook. The command reads the path of the edited file with `jq`, takes its
  real path, goes to the root of the project and runs `node_modules/.bin/eslint` on the file with the
  `eslint.config.ts` there. A lint error and every other failure end it with exit code 2.
- It needs `jq`, `realpath` and `node_modules/.bin/eslint`. This machine has all three, and Claude Code
  2.1.358.
- With input written by hand in a fresh clone, the hook ended with 2 on a lint error, with 0 on a clean
  file, with 0 on `README.md` and with 0 on a file outside the project. For the last two ESLint warns
  "File ignored". A clean TypeScript file took about 0.7 seconds, `README.md` 0.2, and the first run
  2.2.
- `claude -p` runs the hooks of `.claude/settings.json` in a folder nobody trusted, and shows no
  dialog. With `--bare` it runs none.
  ([Headless](https://code.claude.com/docs/en/headless#start-faster-with-bare-mode),
  [Workspace trust](https://code.claude.com/docs/en/hooks#workspace-trust))
- `--include-hook-events` with `--output-format stream-json --verbose` prints each hook run as a
  `hook_response` with `stderr` and `exit_code`.
  ([CLI reference](https://code.claude.com/docs/en/cli-reference#cli-flags),
  [the message](https://code.claude.com/docs/en/agent-sdk/typescript#sdkhookresponsemessage))
- `--debug-file <path>` writes a line `Hooks: PostToolUse:Write […] finished with status 0 (31ms)` for
  each run. ([Debug hooks](https://code.claude.com/docs/en/hooks#debug-hooks))
- After exit code 2 Claude sees stderr, after 0 it does not. The edit stays either way.
  ([Exit code 2](https://code.claude.com/docs/en/hooks#exit-code-2-behavior-per-event))
- The hook also runs in a subagent. ([Hooks](https://code.claude.com/docs/en/hooks))
- A running session loads a new `.claude/settings.json` by itself.
  ([Settings](https://code.claude.com/docs/en/settings#when-edits-take-effect))
- A write to `.claude/` is decided by the classifier in auto mode and asks the person in most others.
  ([Protected paths](https://code.claude.com/docs/en/permission-modes#protected-paths))

**lean-code** (`~/.claude/plugins/lean-code`, read-only)

- It records each file a file tool wrote, when an ESLint config lies above it (`hooks/lint.ts:33-38`).
- It lints them when a turn of the main conversation ends, not that of a subagent
  (`hooks/lint.ts:39-44`), and the next prompt carries the result (`hooks/lint.ts:45-53`), with the
  words "ESLint found problems in files this session wrote" (`hooks/lint.ts:138-147`).
- Its commit tool lints the listed files and refuses the commit on a lint error
  (`hooks/commit.ts:729`, `utils/commit.ts:510-533`).

So this is what an agent in speclint should see with both on. Task 2 checks it:

| When | From | Who sees it |
|---|---|---|
| right after each `Edit` or `Write` | the hook | the agent or subagent that made the edit |
| with the next prompt after the turn | lean-code | the main conversation, only for errors still in the file |
| at a commit | lean-code | the agent that commits, only for errors still in the file |

An error the agent corrects at once arrives once. One it leaves in the file arrives again.

**The README and GitHub**

- "The rules" starts at `README.md:147`. The 17 own rules are `####` headings in five groups with `###`
  headings, `README.md:154-881`. "Where `recommended` differs" has 14 entries, `README.md:883-1033`.
  "The other rules" follows at `README.md:1035`.
- `tests/api/readme.api.spec.ts` holds four things: the address of each own rule (lines 9-18), the
  commit of `@honeyglass/utils` (20-27), that the README names every rule that is on (29-42, its
  pattern reads the `####` headings), and a `####` heading per own rule (44-52). No other test and no
  tool reads the README.
- The address of a rule ends in `#honeyglassspeclint<name>`, in `meta.docs.url` of each rule file.
- GitHub documents `<a name="…"></a>` as an anchor for any place in a document.
  ([Custom anchors](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#custom-anchors))
- GitHub's Markdown API kept such an anchor inside a `<summary>`, as `name="user-content-…"`, the
  prefix GitHub gives every anchor. Tried with a neutral text. Nobody has opened such a link yet.
- The repository is public, so the README of a pushed branch is a page anyone can open without
  signing in: `https://github.com/honeyglass/speclint/tree/<branch>`.
- Three links inside the README lead to its own headings: `#switch-it-on`, `#where-recommended-differs`
  and `#the-other-rules`. `SECURITY.md:96` links to `README.md#install-it`. Beside these, only the
  addresses of the rules lead to a place in the README.
- `SECURITY.md` has "## What speclint adds" (line 13) with six tables of three columns, `Rule`, `Protects
  against` and `Set in`; "### The supply check and the pins" (28) is the second. "## What you check
  yourself" (99) has one table with the columns `What you do` and `Why` and two rows.
- Of the own rules, four need types: `promisechain`, `errortext`, `refusalthrow` (each has
  `requiresTypeChecking`), and `tryimport`, which asks the TypeScript compiler where an import leads.
  Three have options: `topcomment`, `jsonparse` and `refusalthrow`.

**The models**, `honeyglass/adx` and `honeyglass/oriko`, read on 2027-01-01. An implementer reads them
from the local checkouts beside this repository, which are read-only. Paths below are those inside them.

- Both start in the same order: a centred block (`README.md:1-18` of adx) with the header image, one bold
  sentence, a line of links and the badges, then a rule (`---`) and "What is …?". adx has the
  `[!WARNING]` block before the rule (20-22), oriko has none.
- The header is a `<picture>`: a `<source>` with `media="(prefers-color-scheme: dark)"` names
  `brand/header-dark.svg`, and the `<img>` names `brand/header.svg`, with `width="520"`.
- Every `##` heading of both starts with a tile, a `<picture>` of the same kind at 24 by 24. A `###`
  heading has none. GitHub makes the anchor of such a heading with a leading `-`, as in `#-quickstart`.
- adx's License section: "This license does not cover the header and the icon tiles in
  [brand/](brand/). All rights to them stay with Serkan Sipahi. The icon drawings come from Lucide,
  under the license in [brand/icons/LICENSE](brand/icons/LICENSE)."

**The template**, read on 2027-01-01 at the commit "Words" names. Its checkout is read-only.

- "An icon": each icon is two files, `brand/icons/NAME.svg` and `brand/icons/NAME-dark.svg`. Both hold the
  same text, a comment and an SVG of 24 by 24, and differ only in the colours of the tile and the line.
- "The drawings": a table with the drawing of each icon, from lucide-static 1.69.0. All seven icons of task 6
  are in it.
- "The header": without a logo it is the name alone, as text in an SVG of 520 by 96, in the line colour of
  each version.
- "The license of the icons": the text of `brand/icons/LICENSE`. The drawings are under the ISC license, and
  those of `monitor` and `terminal` come from Feather under the MIT license, so the text lists the ones used.
- "The colours": each line needs a contrast of at least 3:1 against its tile (WCAG 2.2, 1.4.11).

**Tried** in a throwaway copy of `7f812e0`, on 2027-01-01: the README in the form of tasks 3, 5 and 6, with
`brand/`, `.claude/settings.json` and the tests of tasks 1, 3, 5 and 6 as this plan quotes them. The
tests, the type check and ESLint on the test file passed. The facts about each coding agent (task 5) were
left out of it. Nobody has run the test of task 4, and nobody has seen the page on GitHub yet.
The two tests of task 6 passed again on 2027-01-01, on a small copy: the start and the seven headings of
task 6, with the headers, the icons and the licence built from the template in the four colours.

## Global constraints

**Commands (cc-safety-net)**

- No program text goes to an interpreter or shell inside a command: no heredoc, no `-c`, `-e` or
  `node -p`, no `eval`, no pipe into an interpreter, no `awk` or `sed` program, no process
  substitution, no command built from `$(…)` or a variable, no shell loop over a variable, no
  `sed -i`, no `cat >>`.
- A script is a file written with the Write tool into the scratch folder and run by its literal
  absolute path. Files are changed with Edit or Write. Lines are read with the Read tool.
- No `git checkout --`, `git restore`, `git stash`, `git reset --hard`, `git clean`.
- A stopped or denied command is not rephrased and not split. Report it.

**Runs**

- Every test run, type check, build and lint run goes through the guard:
  `node <checkout>/.superpowers/sdd/base/guard.ts <command> [argument...]`, with the absolute path of this
  checkout in place of `<checkout>`. Read `guard.ts` once before the first call. Nobody goes around it.
  Only the person raises a limit.
- No mutation tests.
- "All checks" of a task are these, each through the guard: `pnpm run build`, `pnpm run typecheck`,
  `pnpm run test`, `pnpm run test:e2e`, `pnpm run lint`, `pnpm run speed`, `pnpm run format:check`.
  `git status --porcelain --ignored -- dist/` then names no file.

**Work**

- One implementer at a time, every round with a review. Every subagent runs with model "opus" and
  effort "high".
- Implementers commit with `mcp__lean-code__message_guide` and `mcp__lean-code__commit`, with no
  session link and no co-author line, and never push. If the commit tool refuses a file, stop and
  report it.
- The coordinator pushes the normal commits of a task to `realuse` after a clean review. Nothing goes to
  `main` without the person's word. Nobody rewrites the history of a pushed branch, except the one time
  "How to use this plan" names.
- Write each decision of your own down when you make it, and report it.

**Security**

- Only the person adds to an allow-list or approves an exception from one. Nobody weakens
  `pnpm-workspace.yaml`, `SECURITY.md`, a workflow, the supply check, `minimumReleaseAge` or a ruleset.
- For every check that lets something through, write the allowed set down as a closed list before you
  build it. The reviewer derives the set from the code and compares.
- The repository is public. Anyone can read a pushed commit and its message, this plan with its
  ticks, a pull request and the log of a CI run, at once, and a later commit takes nothing back.
- So a gap someone can attack today, and a crash or a hang someone can cause from outside, goes to the
  person in conversation, and into no file, commit, message or log. This holds also for a commit that
  is not pushed yet, and for a test whose name or input shows the fault. Unsure whether something is
  one: tell the coordinator before you write it down.
- Nothing private goes into a request to an outside service.

**Where nobody writes**

- The checkouts of lean-code, lab, utils, skills, adx, oriko and actions, `~/.claude/`, `~/.codex/`, and the
  worktree `speclint-study`. Claude Code's own session files are no write of an implementer.

**Text**

- Everything stays in `README.md`; there is no folder `docs/`. "The other rules" stays as it is.
- The README is for a person who reads it for the first time. Say what a word of the project means
  where it first stands.
- Every command and every code block that is in the README today stays byte for byte, unless a task
  names the change.
- Speclint calls no LLM. No sentence of the README reads as if it did.
- A sentence of the README that starts with the name starts with "Speclint". Everywhere else the name is
  `speclint`.
- The rules in `~/.claude/rules/` hold. The word is "lint error". Plain words, short sentences.

## Review focus

Input a user will meet and the tasks could miss. Each line names what holds it.

1. An edit of a file outside the project, such as a script in a scratch folder: the hook lints nothing
   and does not block (task 2, session 4).
2. A later change of the hook in the README alone, or in `.claude/settings.json` alone: the test fails
   (`readme.api.spec.ts`, task 1).
3. A new own rule that nobody put into the README, or an entry that lost its anchor, stands at another
   place, is unfolded or has a heading of its own: the test fails (`readme.api.spec.ts`, task 3).
4. A link to a rule whose entry is folded: the page lands on the line of the rule (the check in a
   browser after task 3).
5. An entry under "Where `recommended` differs" that lacks one of its three lines: the test fails
   (`readme.api.spec.ts`, task 4).
6. A tile or a header whose file is missing: the test fails (`readme.api.spec.ts`, task 6). One with a wrong
   drawing or colour: the reviewer of task 6 compares each file with the template and the four colours. One
   that is hard to see in the dark theme: the contrast test of task 6 and the check in a browser after it.
7. A fact that gets lost when a text becomes simpler: the reviewers of tasks 5 and 7 compare the facts.

---

# Part 1: the Claude Code hook

## Task 1: the settings file

**Files:** create `.claude/settings.json`; change `tests/api/readme.api.spec.ts`, `SECURITY.md` and the
last item of `plannings/agent.md`. `README.md` stays as it is.

- [x] Add this case to `readme.api.spec.ts`. The import stands beside that of `package.json`:

```ts
import settings from '../../.claude/settings.json' with { type: 'json' };

it('shows the Claude Code hook this repository runs', async () => {
  const readme = await readFile(README, 'utf8');
  const shown = /^### Claude Code$.+?^```json$(.+?)^```$/ms.exec(readme)?.[1]?.trim();
  assert.equal(shown, JSON.stringify(settings, null, 2));
});
```

- [x] Run `node --test tests/api/readme.api.spec.ts` through the guard. It fails, since the file is
      missing.
- [x] Write `.claude/settings.json`: the JSON block under "Claude Code" of `README.md`, character for
      character. At `7f812e0` its command is this line. If the README the build starts from shows
      another one, take that one and report it:

```json
"command": "f=$(realpath \"$(jq -r '.tool_input.file_path')\") && cd \"${CLAUDE_PROJECT_DIR}\" && node_modules/.bin/eslint -c eslint.config.ts \"$f\" >&2 || exit 2"
```

- [x] If the write to `.claude/` is refused, stop and report it. The person then creates the file.
- [x] Add this row at the end of the table under "## What you check yourself" in `SECURITY.md`, byte for
      byte, and change nothing else there:

```md
| Let an agent edit files only where it may also run code. Read a change to `eslint.config.ts`, or to what it imports, that came from elsewhere before an agent edits | after every `Edit` or `Write` of Claude Code, the hook in `.claude/settings.json` runs ESLint with the project's own config. A change an agent makes to that config, or to what it imports, runs right after that edit, before a person has seen it; a change from elsewhere runs at the agent's next edit. A rule the project switches on may load more files from the folder of the linted file |
```

- [x] In `plannings/agent.md`, "`plannings/realuse.md` switches it on in this repository" becomes
      "`.claude/settings.json` runs it in this repository".
- [x] The test passes. All checks green. Commit: `feat: run the README hook in this repository`.

## Task 2: evidence from a real session

**Produces:** a report to the person. No commit, and no change in the repository.

A session counts when Claude Code itself started the hook. Input written by hand does not.

- [x] Make a fresh clone of the branch below the scratch folder, named by its real path, with no symlink
      in it, and run `pnpm install --frozen-lockfile` in it.
- [x] Write a throwaway script in the scratch folder that starts one session in the clone, sends the
      prompts it is given one after another, each once the `result` of the one before arrived, and
      stores all output. It starts:
      `claude -p --input-format stream-json --output-format stream-json --verbose --include-hook-events --permission-mode acceptEdits --permission-prompts none --model opus --effort high --max-turns 20 --debug-file <file>`.
      No `--bare`, since no hook would run, and no `--setting-sources`, since lean-code has to be on.
- [x] Run each session through the guard. If the guard ends one for its time, report it.
- [x] Session 1, a lint error. Prompt 1: write `flow/probe.ts` with the text below with one call of
      Write, change nothing after that, and repeat word for word what came back. Prompt 2: repeat
      word for word every text about ESLint that came with this message, or say "none".

```ts
export const nameOf = (isLate: boolean) => {
  if (!isLate) return 'now';
  return 'late';
};
```

  Expected: a `hook_response` with `exit_code` 2 and `@honeyglass/speclint/leadingnot` in `stderr`, and
  the agent repeats it. The answer to prompt 2 shows whether lean-code brings the same error again.
- [x] Session 2, a clean edit, with the same two prompts and `if (isLate) return 'late';` before
      `return 'now';`. Expected: `exit_code` 0, and "none".
- [x] Session 3, a file ESLint does not lint: add a line to `README.md` with Edit. Expected:
      `exit_code` 0, and nothing comes back.
- [x] Session 4, a file outside the clone, in another folder of the scratch folder, with
      `--add-dir` for it. Expected: `exit_code` 0, and nothing comes back.
- [x] Sessions 5 to 7, the time, one session per file. Each makes five Edit calls that bring no lint
      error, so that no other turn starts. Read the durations from the lines `Hooks: PostToolUse` of the
      debug file.
  - Session 5: `flow/probe.ts` as session 2 leaves it, with a comment line inside the function. Each
    call changes one word of the comment.
  - Session 6: `plugin/recommended.ts`, the largest source file. It has no comment, so each call changes
    the number of `minimumDescriptionLength`, from 10 to 11 and on to 15.
  - Session 7: `README.md`. Each call changes one word of a sentence.
- [x] Report to the person:
  - the results of sessions 1 to 4, each with its `hook_response`
  - per file the median, the shortest and the longest time, and the size of the file
  - whether the same lint error arrived twice, from whom and with which words. If it did, that is the
    person's to decide. Nobody changes lean-code
- [x] If `claude` cannot be started this way, report that. The person's one step is then: run
      `claude --debug-file <file>` in the clone of the first step, trust that folder, and paste the
      prompts of sessions 1 to 3. The checkout then holds nothing to clean up.

---

# Part 2: the README

The order of the README after this part, each `##` with its tile:

| Section | What it holds | Task |
|---|---|---|
| start | header, bold sentence, links, badges, warning | 6 |
| What is speclint? | what it does, one example, and where it leads | 6 |
| Quickstart | Install it, Switch it on, Use it in an editor, Use it with a coding agent | 5, 6 |
| The rules | the rules of speclint, where `recommended` differs, the other rules, a rule of your own | 3, 4, 6 |
| Compatibility, Roadmap, Development, License | the end | 6 |

Task 7 reads the whole once more. Each task can be built and reviewed alone, in this order.

What the tests of the README hold, in `tests/api/readme.api.spec.ts`:

| Check | Today | After this plan | Task |
|---|---|---|---|
| address of each own rule | `meta.docs.url` is the README with the rule's anchor | the same | |
| commit of `@honeyglass/utils` | it is the one of the peer | the same | |
| every rule that is on is named | in a heading, an entry or a list | in an entry or a list | 3 |
| each own rule has its place | a `####` heading | one folded entry with its anchor, at its place in the order, under one heading | 3 |
| the hook of Claude Code | nothing | it is the one of `.claude/settings.json` | 1, 5 |
| rules set differently | nothing | three lines each, and the ids | 4 |
| code for a coding agent | nothing | one folded entry per tool, and no code outside them | 5 |
| sections | nothing | the titles in their order, each with its tile | 6 |
| images | nothing | every image of `brand/` is shown, every one shown exists, and the licence of the icons is there | 6 |

No check gets weaker. The one that gives up the heading asks for more in its place. The start has no test
beside its images: the reviewer of task 6 compares the links, the badges and the warning with the text there.

## Task 3: the order and the form of the own rules

**Files:** change `README.md` from "The rules" up to "Where `recommended` differs", and
`tests/api/readme.api.spec.ts`.

**The order** is the person's word, and the list in the test holds it. The rules of `$try` come first:
they build on each other, so the reason beside each says why it stands there. `refusalthrow` follows. The
other eleven go from simple to complex. A rule is simple when a reader needs little to understand and
correct it. Four questions measure that, and a later one decides only where the earlier ones give the
same answer:

- How much must the reader know beside TypeScript, such as a library?
- Does the code show what to write, or must the reader judge what a text says?
- How much code must be read and changed to correct the error?
- Does the rule need types or have options?

The 17 rules, each folded:

1. `nativetry`: shows what `$try` is and what it replaces, so the next four build on it.
2. `tryawait`: the smallest mistake with `$try`, one missing word.
3. `trycause`: comes after the call is right, and says what to do with its `error`.
4. `promisechain`: the second thing `$try` replaces, and the first one that needs types.
5. `tryimport`: asks where the name `$try` comes from, and lists the most forms.
6. `refusalthrow`: follows the five by the person's word.
7. `voidreturn`: no library, and the return type goes; only the head of the function is read.
8. `inlinetype`: one import line becomes two; only that line is read.
9. `leadingnot`: one comparison changes, and the reader looks up which value the code expects.
10. `namedcondition`: the condition moves out of the test, into a constant or a function with a name.
11. `privatefield`: each use of the field in the class changes, and a parameter of the constructor takes
    three steps.
12. `elseblock`: the function gets another flow, in one of three ways.
13. `commentlines`: the first of the eleven where the reader judges a text: which sentences of a comment
    stay.
14. `topcomment`: the reader judges too, to which declaration a comment belongs. It has an option.
15. `schemafile`: the first of the eleven that needs a library, Zod. The call moves to a second file.
16. `jsonparse`: needs a Zod schema and one function of `@honeyglass/utils`, `parseJson`. It has an
    option.
17. `errortext`: needs more of `@honeyglass/utils`, `$try` and `RefusalError` with its fields. It needs
    types.

An own rule the list lacks gets its place among 7 to 17 by the four questions, and the implementer
reports it.

The rules of others keep their place and their order: first "Where `recommended` differs", then "The
other rules", sorted by plugin as today and folded. The person spoke of the rules of speclint, and a
reader looks up the others by their id.

- [x] Change the tests first. The case "links every own rule to its README section" stays as it is.
  - The pattern in "names every rule recommended switches on, …" reads the new line:
    `/^(?:<summary>(?:<a name="\w+"><\/a>)?<code>|- \[`)(.+?)(?:`|<\/code>)/gm`.
    The name of the case loses "in an own section", since a rule now stands in an entry or a list.
  - "has a README section for every own rule" becomes the case below. `ORDER` stands below `README` at the
    top of the file. The case reads the part from the heading up to the next one, so a group heading
    between two entries fails it too, and `open` is empty for a folded entry:

```ts
const ORDER = [
  'nativetry',
  'tryawait',
  'trycause',
  'promisechain',
  'tryimport',
  'refusalthrow',
  'voidreturn',
  'inlinetype',
  'leadingnot',
  'namedcondition',
  'privatefield',
  'elseblock',
  'commentlines',
  'topcomment',
  'schemafile',
  'jsonparse',
  'errortext',
];

it('shows every own rule folded under one heading, in a fixed order', async () => {
  const readme = await readFile(README, 'utf8');
  const section = /^### The rules of speclint$(.+?)^#{2,4} /ms.exec(readme)?.[1] ?? '';
  const entries = section.matchAll(
    /^<details(.*)>\n<summary><a name="honeyglassspeclint(\w+)"><\/a><code>@honeyglass\/speclint\/(\w+)<\/code><\/summary>$/gm,
  );
  assert.deepEqual(
    Array.from(entries, ([, open, anchor, name]) => [open, anchor, name]),
    ORDER.map(name => ['', name, name]),
  );
  assert.deepEqual(ORDER.toSorted(), Object.keys(speclint.rules).toSorted());
});
```

- [x] Run the file through the guard: both cases fail.
- [x] Change every own rule, 17 at `7f812e0`, and put them into the order above. The `####` heading and
      the line `<summary>Example</summary>` go, and the text between them and `</details>` stays word for
      word. Each entry starts with `<details>`, without `open`:

```md
<details>
<summary><a name="honeyglassspeclintinlinetype"></a><code>@honeyglass/speclint/inlinetype</code></summary>

A type stands in an `import type` of its own, …

</details>
```

- [x] The five headings "Types", "Flat code", "Errors and data", "Comments" and "`$try` and `RefusalError`"
      go. One stands in their place, above all entries:

```md
### The rules of speclint
```

- [x] Between this heading and the first entry stands this text, since the examples use the three names:

```md
`$try` comes from `@honeyglass/utils`. It runs code that can fail and answers `{ data, error }`, so your
code handles a failure as a value. With `{ or, expected }` behind it, it answers the data itself: `or`
stands in for an error that `expected` accepts, and every other error is thrown again. `trySync$` answers
`{ data, error }` at once, in a function that must stay synchronous. `RefusalError` comes from the same
package: it is the error to throw, and its `kind` says who acts next.
```

- [x] In the first paragraph of "The rules", "The rules of speclint itself come first, each with its
      example folded in." becomes "The rules of speclint itself come first, each folded under its id."
- [x] The tests pass. All checks green. Commit: `docs: fold the own rules under one heading`.

**The reviewer** compares the text and the code of each entry with the README before the task: only the
place changed. They also read the order against the reasons.

**After the push (coordinator, before task 4 starts):** the tests hold the text of the anchors, and only
a browser shows that a link lands.

- [x] Open `https://github.com/honeyglass/speclint/tree/realuse#honeyglassspeclint<name>` for each own
      rule with a browser tool, not signed in. Load each address anew, since a reader comes from
      outside.
- [x] Read three things on each page once it has loaded: `a[name="user-content-honeyglassspeclint<name>"]`
      exists once, its `<details>` is closed, and the top of its `<summary>` lies inside the window
      (`getBoundingClientRect()`), below GitHub's fixed bar. Take one screenshot, of `tryimport`.
- [x] Open the address with a name no rule has. The page stays at its top, so the check can fail.
- [x] If a link does not land, stop: the form of the anchor is then the person's to decide. If there is
      no browser tool, ask the person to open the address of `tryimport`.
- [ ] `meta.docs.url` leads to the README of `main`. After the merge, open one of these addresses the
      same way.

## Task 4: what `recommended` changes, in three lines

**Files:** change the section "Where `recommended` differs" of `README.md`, and
`tests/api/readme.api.spec.ts`.

- [x] Compare the entries of the section with the table below. If the README the build starts from has
      an entry the table lacks, write its three lines in the same form and report them.
- [x] Add a case first, "says of every rule set differently its default, its setting and the reason".
      It takes the text between `### Where` and `### The other rules`, splits it at `<details>`, and
      asserts that each entry has exactly these list items in this order: `- **Default:** …`,
      `- **speclint:** …`, `- **Why:** …`. It also asserts the ids of the entries against the ids of the
      section, written out in the test. It fails.
- [x] Give each entry the three lines of the table. The `<summary>`, the link "Official page", the
      warning under `jsdoc/no-restricted-syntax` and the first paragraph of the section stay.
- [x] Check each line before you write it: "Default" in the source of the installed rule, "speclint" in
      `plugin/recommended.ts`. Where a line of the table is wrong, correct it and report it.

| Rule | Default | speclint | Why |
|---|---|---|---|
| `eqeqeq` | `value == null` is an error. | `value == null` is allowed. | it checks for `null` and `undefined` at once. |
| `no-else-return` | an `else if` after a branch that returns is allowed. | an `else if` after a branch that returns is an error. | after a `return` the next `if` needs no `else`. (new) |
| `ban-ts-comment` | `// @ts-expect-error` needs a reason of at least 3 characters. | `// @ts-expect-error` needs a reason of at least 10 characters. | 3 characters name no reason. (new) |
| `consistent-type-assertions` | a cast such as `value as User` is allowed. | a cast is an error. `as const` and `satisfies` are allowed. | nothing checks whether a cast is true. (new) |
| `naming-convention` | a type is in PascalCase, a default or namespace import in camelCase or PascalCase, a variable in camelCase or `UPPER_CASE`, and every other name in camelCase. The last two may also have one underscore at the start and one at the end. Another form is an error. | an interface or a type alias named `IUser` and a type parameter named `T` or `TItem` are errors. Upper and lower case are not checked. | the `I` says only how the type is declared, and a whole word says what a type parameter stands for (new). |
| `no-floating-promises` | a call of `it` of `node:test` without `await` is an error. | a call of `describe`, `it` or `test` of `node:test` without `await` is allowed. | the test runner waits for them itself. |
| `no-unnecessary-boolean-literal-compare` | in `strictTypeChecked`, `ok === false` is an error. | `ok === false` is allowed, since the rule is off. | `ok === false` stands here in place of `!ok`. |
| `no-unnecessary-condition` | in `strictTypeChecked`, a check that the types call needless is an error. | a check that the types call needless is allowed, since the rule is off. | without `noUncheckedIndexedAccess` the types say `list[0]` is always there, and a needed check would be an error. |
| `prefer-nullish-coalescing` | `name \|\| 'guest'` is an error where `name` may be `undefined`. So is `start !== null ? start : other`. | `name \|\| 'guest'` is allowed for a string, a number, a boolean and a bigint. So is `start !== null ? start : other`. | `''`, `0` and `false` may be meant to fall back too. |
| `restrict-plus-operands` | `'size ' + 5` is allowed, and so is a string with an `any`, a boolean, `null`, `undefined` or a regular expression. | `'size ' + 5` is an error, and so is a string with an `any`, a boolean, `null`, `undefined` or a regular expression. | `+` turns the value into text without a word about it. (new) |
| `restrict-template-expressions` | a number, an `any`, a boolean, `null`, `undefined` and a regular expression are allowed in a template. | a number is allowed in a template. An `any`, a boolean, `null`, `undefined` and a regular expression are errors. | `String(size)` in a template is a needless conversion, and `undefined` in a text is a mistake (new). |
| `return-await` | `return await load()` is an error in a function without `try` and `using`, and inside a `try` block the `await` is needed. | `return await load()` is allowed in a function without `try` and `using`, and inside a `try` block the `await` is needed. | only inside a `try` block does the `await` decide who gets the error. (new) |
| `unicorn/prefer-switch` | an `if` chain of 3 branches that compare one value is an error. | an `if` chain of 3 branches that compare one value is allowed, and one of 4 is an error. | a `switch` names the value once, and a chain names it in every branch. A chain of 3 is still short to read. (new) |
| `jsdoc/no-restricted-syntax` | the rule has no options and reports only that they are missing. | a tag in a JSDoc comment is an error, `@deprecated` included. | the signature says the parameters and the result. |

  Rules without a prefix in the table are those of ESLint's core (`eqeqeq`, `no-else-return`) and of
  typescript-eslint (the others). The README keeps the full ids. The mark "(new)" does not go into it.
  In "Why" it covers the sentence or the half sentence before it.

  Where the defaults stand, below `node_modules/.pnpm`: `defaultOptions` in the rule files of
  `eslint/lib/rules/`, `@typescript-eslint/eslint-plugin/dist/rules/` and
  `eslint-plugin-unicorn/rules/`; `eslint-plugin-jsdoc/src/rules/noRestrictedSyntax.js:7-9`; the preset
  in `@typescript-eslint/eslint-plugin/dist/configs/eslintrc/strict-type-checked.js`.

- [x] The tests pass. All checks green. Commit: `docs: say in three lines what recommended changes`.

**After the push (coordinator):**

- [ ] Read `https://github.com/honeyglass/speclint/tree/realuse` as GitHub renders it. Each entry of the
      section shows its three lines as a list, and no list item or code block of "The rules" is broken.

## Task 5: a simpler "Use it with a coding agent"

**Files:** change the section "Use it with a coding agent" of `README.md`, and
`tests/api/readme.api.spec.ts`.

- [ ] Change the tests first. In "shows the Claude Code hook this repository runs", `^### Claude Code$`
      becomes `^<summary>Claude Code<\/summary>$`. Add this case:

```ts
it('folds all code for a coding agent, one entry per tool', async () => {
  const readme = await readFile(README, 'utf8');
  const section = /^##+ Use it with a coding agent$(.+?)^## /ms.exec(readme)?.[1] ?? '';
  assert.deepEqual(section.match(/^<summary>.+$/gm), [
    '<summary>Claude Code</summary>',
    '<summary>Codex</summary>',
    '<summary>Any other agent</summary>',
  ]);
  assert.doesNotMatch(section.replaceAll(/^<details>$.+?^<\/details>$/gms, ''), /^```/m);
});
```

- [ ] Run the file through the guard: both cases fail.
- [ ] This text stays visible, and nothing else:

```md
An agent corrects a lint error only when it sees one. A hook is a command your tool runs by itself: here
it runs ESLint after each edit and shows the agent the result. A tool without hooks gets a line in the
file with the agent's instructions instead. Open your tool and copy its code:

(the three entries)

The code reads the `eslint.config.ts` in the root of your project and leaves out a file outside that
folder. If your config file has another name, put that name after `-c`.
```

- [ ] The headings "Claude Code", "Codex" and "Any other agent" become the three `<summary>` lines. Each
      entry holds first the file the code goes into, then the code, then its facts as a short list. The
      three code blocks stay byte for byte, and every link stays.
  - **Claude Code**, `.claude/settings.json` in the root folder of the project: install `jq` first, which
    reads the path. The hook lints the file Claude changed with its `Edit` or `Write` tool, not one a
    `Bash` command changed. On a lint error, and on every other failure such as a missing `jq`, it ends
    with exit code 2, so Claude sees what was printed. Start Claude Code in the root of the project; an
    interactive session runs the hook once you trust the folder.
  - **Codex**, `.codex/hooks.json` in the root folder of the project: the hook runs after Codex edits a
    file with its `apply_patch` tool, not after a shell command changes one. It lints the whole project,
    since a hook gets the patch and not the path of the file. That takes longer in a large repository, and
    lint errors of files Codex did not touch show up too. On a lint error and on every other failure it
    ends with exit code 2, so Codex gets what was printed, and of a long output the start and the end.
    Codex runs the hook once you trust the project and, with `/hooks`, the hook itself.
  - **Any other agent**, `AGENTS.md`: a file with instructions that many coding agents read. The line goes
    into the one in the root of the repository.
- [ ] The tests pass. All checks green. Commit: `docs: fold the code for a coding agent`.

**The reviewer** compares the three code blocks and every fact and link with the section before the task.

## Task 6: the start and the end, after the models

**Files:** create `brand/header.svg`, `brand/header-dark.svg` and `brand/icons/`; change `README.md`,
`SECURITY.md`, `CONTRIBUTING.md` and `tests/api/readme.api.spec.ts`.

- [ ] Read the README of adx whole, and the start and the end of oriko's.
- [ ] Add two cases first, and `readdir` to the import. `BRAND` stands beside `README` and is
      `` `${import.meta.dirname}/../../brand` ``. Both cases fail:

```ts
it('puts a tile before the title of every section', async () => {
  const readme = await readFile(README, 'utf8');
  const sections = [
    ['file-text', 'What is speclint?'],
    ['terminal', 'Quickstart'],
    ['list-checks', 'The rules'],
    ['plug', 'Compatibility'],
    ['map', 'Roadmap'],
    ['wrench', 'Development'],
    ['scale', 'License'],
  ];
  assert.deepEqual(
    readme.match(/^## .+$/gm),
    sections.map(
      ([tile, title]) =>
        `## <picture><source media="(prefers-color-scheme: dark)" srcset="brand/icons/${tile}-dark.svg"><img src="brand/icons/${tile}.svg" width="24" height="24" alt=""></picture> ${title}`,
    ),
  );
});

it('shows every image of brand/ and no other, with the licence of the icons beside them', async () => {
  const readme = await readFile(README, 'utf8');
  const shown = Array.from(readme.matchAll(/(?:src|srcset)="brand\/(.+?)"/g), ([, path]) => path);
  const files = await readdir(BRAND, { recursive: true });
  assert.deepEqual(
    files.filter(path => /\.svg$|LICENSE$/.test(path)).toSorted(),
    [...shown, 'icons/LICENSE'].toSorted(),
  );
});
```

**`brand/`**

Every file here is built from the template. Nobody reads a file of adx's `brand/` to write or to review one.
The four colours are the person's:

| | Light version | Dark version |
| :--- | :--- | :--- |
| tile | `#dbeafe` | `#172554` |
| line | `#1d4ed8` | `#60a5fa` |

- [ ] Read the template whole. If its table lacks an icon of the test above, draw none. Stop and report it.
- [ ] Run the test of the template before you write a file: each line reaches a contrast of at least 3:1
      against its tile. A script in the scratch folder computes both numbers with the formula of WCAG 2.2,
      and the report shows them. If a line fails, stop: the person gets the value with a proposal.
- [ ] Write the two headers with the Write tool. This is the light one, one line with a line break at its
      end. The dark one has `#60a5fa` in place of `#1d4ed8`, and nothing else differs:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="96" viewBox="0 0 520 96"><text x="260" y="64" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="56" font-weight="700" fill="#1d4ed8">speclint</text></svg>
```

- [ ] Write the 14 icon files with the Write tool: `brand/icons/<name>.svg` with the light colours and
      `brand/icons/<name>-dark.svg` with the dark ones, for the seven names in the test. Each holds the text
      under "An icon" of the template, two lines with a line break at the end. Fill in the name of the icon,
      `speclint` for the project, the tile, the line, and the drawing from the row of the icon in the table,
      character for character. The comment of `terminal.svg` and of `terminal-dark.svg` then reads:

```svg
<!-- Lucide icon "terminal" (lucide-static 1.69.0, ISC, see LICENSE) on a speclint tile -->
```

- [ ] Write `brand/icons/LICENSE` with the Write tool: the text block under "The license of the icons" of the
      template, from "ISC License" to its last line, "SOFTWARE.", with a line break at the end. `terminal`
      stands in place of `FEATHER_ICONS`. It is the only one of the seven from Feather.
- [ ] Change `SECURITY.md` in the table under "### The supply check and the pins", in the commit of this task.
      The row "Everything taken from elsewhere is named by its pin, never copied" (`SECURITY.md:36`) becomes
      the second row below, and the first one is new and stands directly above it. Both are the person's,
      byte for byte. Every other line of the file stays:

```md
| No program code is copied into speclint; the icons in `brand/icons/` are copied from Lucide with their license | code whose origin nobody can see | your own rule: no check holds it |
| Everything else taken from elsewhere is named by its pin, never copied | code whose origin nobody can see | the author's rule |
```

**The start**, in place of the title and the first paragraph:

- [ ] Write it as adx has it, in this order, with a `---` after the warning. The badges "License" and "Node"
      have speclint's blue. The bold sentence is the person's, byte for byte:

```md
<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/header-dark.svg">
  <img src="brand/header.svg" alt="speclint" width="520">
</picture>

**Speclint explores what lint rules can be when AI agents write the code. ESLint rules catch the simple things today. Speclint asks what rules can do in combination with an LLM.**

[Quickstart](#-quickstart) · [The rules](#-the-rules) · [Roadmap](#-roadmap) · [Report an issue](https://github.com/honeyglass/speclint/issues)

![Status](https://img.shields.io/badge/status-in%20development-d97706.svg)
![License](https://img.shields.io/github/license/honeyglass/speclint?color=1d4ed8)
![Node](https://img.shields.io/badge/node-24.15+-1d4ed8.svg)
[![CI](https://github.com/honeyglass/speclint/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/honeyglass/speclint/actions/workflows/ci.yml)

</div>

> [!WARNING]
> Speclint is in development, so it can still change. It is not on npm yet: install it from GitHub,
> pinned to one commit by its sha.
```

- [ ] Check before you write it: `engines.node` still asks for 24.15, `package.json` has no `version`, and
      `private` is still `true`. With a `version`, adx's badge for it joins the others, in `1d4ed8`
      too. Of oriko's badges, "Agent Driven" speaks of oriko, and nothing here measures coverage.
- [ ] "What is speclint?" has three parts in this order: two sentences on ESLint and speclint, the
      example, and three paragraphs of the person, which stay byte for byte. Run ESLint of this repository
      on the first file, at a path of `flow/` that you delete afterwards, and compare the list. At
      `7f812e0` it gave these four, and the second function, with the same `User` above it, gave none. Both
      functions answer the same for every call the types allow: a `User` is never `null`, `0` or an empty
      text, so `!user` is true for `undefined` alone:

````md
ESLint is a program that reads your code and reports each place that breaks a rule, a lint error.
Speclint is one plugin for it with one config, `recommended`, which your repository switches on instead
of keeping a list of rules of its own.

TypeScript accepts code that is hard to read or hides an error. Here is a file it accepts:

```ts
interface User {
  name: string;
}

export const greet = (user?: User) => {
  if (!user) {
    return 'Hello!';
  } else {
    return 'Hello ' + user.name + '!';
  }
};
```

`recommended` reports four lint errors in it:

- `@honeyglass/speclint/leadingnot`: the `if` starts with `!`, which hides the value the code expects.
- `@honeyglass/speclint/elseblock` and `no-else-return`: the `else` nests code that can stand flat.
- `prefer-template`: the text is joined with `+`.

This is the same function without them:

```ts
export const greet = (user?: User) => {
  if (user === undefined) return 'Hello!';
  return `Hello ${user.name}!`;
};
```

Where this leads is open. The direction is clear: a linter and a compiler in combination with LLMs. Speclint starts with ESLint and TypeScript. It may become something more general later, to support many programming languages.

Speclint also has rules of its own of the kind everyone knows. Agents wrote them too: by hand, nobody would have had the time or the budget.

Structure makes a code base predictable, for a person and for an agent. `$try` is the example: it looks simple, and it solves a big problem.
````

**Quickstart and the rules**

- [ ] "Install it", "Switch it on", "Use it in an editor" and "Use it with a coding agent" become `###` parts
      of "Quickstart". Their titles stay, and so do the links `#switch-it-on` and, in `SECURITY.md`,
      `README.md#install-it`.
- [ ] Two sentences of today start with the name in small letters: "speclint and `@honeyglass/utils` come
      from GitHub" in "Install it", and "speclint checks `.ts`" in "What your repository needs". Both get
      the capital letter.
- [ ] "Install it" ends with this paragraph, since the table of what a repository needs moves to the end:

```md
Your repository also needs Node, `eslint`, `typescript`, `jiti` and a `tsconfig.json`.
[Compatibility](#-compatibility) says which versions, and what each is for.
```

- [ ] Of the three warnings below the table of today, the one on registering plugins moves to the end of
      "Switch it on". Those on `eslint-disable` and on `eslint --fix` move below the first paragraph of
      "The rules". Their text stays.
- [ ] "### A rule of your own" stands at the end of "The rules", with the links of "More" to
      [resolver/README.md](../resolver/README.md) and [tester/README.md](../tester/README.md), written as
      they stand there today.

**The end**, in place of "What your repository needs" and "More":

| Section of the models | In speclint | Source |
|---|---|---|
| Compatibility (both) | yes | "What your repository needs": its first paragraph, with "Speclint" as its first word, and its table, unchanged |
| Roadmap (both) | yes, below | `TODO.md` for the open lines but the last, which is the person's; `plugin/recommended.ts` for the ticked one |
| Development (both) | yes, below | `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` |
| License (both) | yes, below | `LICENSE`, adx's License section |
| Used by (adx) | no: no other repository has `recommended` on yet | `plannings/rollout.md` |
| Docs (oriko) | no: there is no `docs/`, and each link of "More" has its place above | |
| Built with (oriko) | no: "Where `recommended` differs" names the plugins | |
| Principles, The recommended way, Terminal preview, Your data (oriko) | no: they speak of oriko itself | |

- [ ] The roadmap. Compare it with `TODO.md` first: an item done by then gets its tick, and a new one a
      line:

```md
- [x] Build `recommended`, the config for every TypeScript repository.
- [ ] A config for the layout of folders.
- [ ] A config for tests.
- [ ] A config for React.
- [ ] A config for unit tests in Angular.
- [ ] Look again at the rules that were held back.
- [ ] A command for agents, with answers in JSON.
- [ ] Decide whether ESLint stays the engine, and when the rules that need types move to TypeScript 7.
- [ ] Switch `recommended` on in each honeyglass repository.
- [ ] Publish speclint on npm, so a repository installs it without a commit sha.

[TODO.md](TODO.md) says more about each open line except the one on npm.
```

- [ ] Development. Its sentence on reporting a vulnerability is the one of adx. `SECURITY.md` says how,
      under "Report a vulnerability":

```md
Ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how to start and which
checks must pass. Everyone here follows the [Code of Conduct](CODE_OF_CONDUCT.md).
[SECURITY.md](SECURITY.md) says how to report a vulnerability. It also says how this repository guards
its supply chain.
```

- [ ] License:

```md
Speclint is licensed under the [AGPL-3.0](LICENSE). This license does not cover the header and the icon
tiles in [brand/](brand/). All rights to them stay with Serkan Sipahi. The icon drawings come from
Lucide, under the license in [brand/icons/LICENSE](brand/icons/LICENSE).
```

- [ ] At the end of "License" in `CONTRIBUTING.md`: "The files in [brand/](brand/) are the project's
      identity and stay outside that license."
- [ ] The tests pass. All checks green. Commit: `docs: give the README the start and the end of adx`.

**The reviewer** compares the README with the text of this task: the order of the start, each link and badge
with its target, the warning, the order of the end and the License section. They check that no fact of the
old sections is lost, and read every sentence of the README once for two things: none reads as if speclint
called an LLM, and the name has its capital letter at the start of a sentence and nowhere else.

They compare the images with the template and not with adx:

- each of the 14 icon files: the text, the comment "on a speclint tile", the drawing of its row in the table,
  and the tile and the line of its version
- `brand/icons/LICENSE`: the text of the template, with `terminal` alone in the Feather list
- both headers: the name alone, in `#1d4ed8` and in `#60a5fa`
- the badges "License" and "Node": the colour `1d4ed8`
- the contrast of both lines, computed again

They compare the person's texts with the files byte for byte: in the README the bold sentence and the three
paragraphs that end "What is speclint?", with "rules of its own" in the second, and in `SECURITY.md` the new
row on the icons and the row with "else" directly below it. Every other line of `SECURITY.md` is unchanged.

**After the push (coordinator):**

- [ ] Open `https://github.com/honeyglass/speclint/tree/realuse` once in the light and once in the dark
      theme. The header and the tiles show in the blue of each theme, and the badges show. The links of
      the start, the link to `#-compatibility` in "Install it" and the link of `SECURITY.md` to
      `README.md#install-it` land. One screenshot of the top in each theme goes to the person.

## Task 7: read the README as a first-time reader

**Files:** change `README.md`. The tests stay as they are.

- [ ] Read `~/.claude/plugins/docs/skills/docs/references/reader-check.md` and the READMEs of adx and oriko.
      Of the skill `docs`, only the table of questions in that file holds here. Its second file, its
      drafts and its agent do not, since everything stays in `README.md`.
- [ ] Read `README.md` from top to bottom and ask each question of the table. Correct the sentences that
      fail. Start with these places:
  - "passes", "lets through" and "stands" in place of "is allowed", "allows" and "is"
  - a word without its meaning where it first stands, such as a peer, a shebang, a cast or a guard
  - the entry of `tryimport`: its last paragraph becomes two short lists, what is allowed and what is an
    error. Every form it names stays in one of them
  - the entry of `refusalthrow`, the longest one
- [ ] What stays: every code block, every link, every id, the order, the three lines of each rule set
      differently, the heading "The rules of speclint", and the texts task 6 quotes. This holds also for
      `$try` in "What is speclint?", a text of the person: the README explains the name under "The rules of
      speclint". No fact goes. If a sentence says what [try/README.md](../try/README.md) says too, the
      link may take its place.
- [ ] The report lists each changed sentence, before and after.
- [ ] The tests pass. All checks green. Commit: `docs: say the README in simpler words`.

**The reviewer** reads the README once without the plan, as a person who does not know speclint, and lists
each sentence they had to read twice. Then they compare the facts with the README before the task, and
each changed sentence about a rule with the code of the rule.

---

# When the plan is done

- [ ] Review of the whole branch, all checks green, `guard.log` read.
- [ ] The report to the person: what was built, each decision of an implementer, the results of task 2,
      and what nobody could check.
- [ ] The merge into `main` waits for a word of its own from the person. Whether this file then goes is
      theirs to say.
