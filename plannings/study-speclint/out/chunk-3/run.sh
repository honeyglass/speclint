#!/bin/bash
here=plannings/study-speclint
for d in "$here"/out/chunk-3/*/; do
  echo "################ $(basename "$d")"
  cd "$d" || exit 1
  for f in bad.ts bad-used.ts good.ts; do
    [ -f $f ] || continue
    echo "== $f without"; bash $here/check.sh $f | sed "s|$d||"
    echo "== $f with"; bash $here/check.sh base.d.ts $f | sed "s|$d||"
  done
  echo "== base alone"; bash $here/check.sh base.d.ts
done
