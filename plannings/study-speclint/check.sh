#!/bin/bash
# Usage: check.sh [--node] <file.ts or .d.ts>...
# Compiles the files together with prelude.d.ts (the type Refused<Message>) and prints the errors.
# No output means: no error. --node adds the types of Node.js (Buffer, process, node:fs, …).
# Run it from the repository root: --ignoreConfig keeps the tsconfig.json there out of the run.
set -u
types=()
if [ "${1:-}" = "--node" ]; then
  shift
  types=(--typeRoots node_modules/@types --types node)
fi
node_modules/.bin/tsc \
  --ignoreConfig --noEmit --strict --target es2022 --lib es2022,dom,dom.iterable \
  --module nodenext --pretty false ${types[@]+"${types[@]}"} \
  plannings/study-speclint/prelude.d.ts "$@" 2>&1 | cut -c1-400
exit 0
