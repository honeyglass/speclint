#!/bin/bash
# usage: run.sh rule [--node]
U=plannings/study-speclint
cd "$U/out/chunk-5/$1" || exit 1
shift
for f in bad bad-used good; do
  [ -f $f.ts ] || continue
  echo "## $f without"; bash $U/check.sh "$@" $f.ts
  if [ -f base.d.ts ]; then echo "## $f with"; bash $U/check.sh "$@" base.d.ts $f.ts; fi
done
[ -f base.d.ts ] && { echo "## base alone"; bash $U/check.sh "$@" base.d.ts; }
