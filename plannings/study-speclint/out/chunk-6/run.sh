U=plannings/study-speclint
cd $U/out/chunk-6
for n in "$@"; do
  f=; [ $n = prefer-array-slice ] && f=--node
  echo "######## $n"
  for x in bad bad-used good; do echo "== $x (no base)"; bash $U/check.sh $f $n/$x.ts; done
  echo "== base alone"; bash $U/check.sh $f $n/base.d.ts
  for x in bad bad-used good; do echo "== $x"; bash $U/check.sh $f $n/base.d.ts $n/$x.ts; done
done 2>&1 | sed "s#$U/out/chunk-6/##g" | cut -c1-230
