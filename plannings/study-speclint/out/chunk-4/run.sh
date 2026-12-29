U=plannings/study-speclint
cd $U/out/chunk-4
for n in "$@"; do
  flag=; [ $n = no-new-buffer ] && flag=--node
  echo "######## $n"
  cd $n
  for f in bad bad-used good; do [ -f $f.ts ] && { echo "-- plain $f"; bash $U/check.sh $flag $f.ts; }; done
  if [ -f base.d.ts ]; then
    echo "-- base alone"; bash $U/check.sh $flag base.d.ts
    for f in bad bad-used good; do echo "-- with $f"; bash $U/check.sh $flag base.d.ts $f.ts; done
  fi
  cd ..
done
