// Compiles every probe and prints, per file, the examples that give an error.
const fs = require('fs');
const {execFileSync} = require('child_process');
const check = '../../check.sh';
for (const name of fs.readdirSync('.').filter(d => fs.statSync(d).isDirectory()).sort()) {
  const has = f => fs.existsSync(`${name}/${f}`);
  const stubs = has('stubs.d.ts') ? [`${name}/stubs.d.ts`] : [];
  const run = files => execFileSync('bash', [check, ...stubs, ...files], {encoding: 'utf8'});
  console.log(`=== ${name}`);
  if (has('base.d.ts')) console.log(' base alone:', run([`${name}/base.d.ts`]).trim() || 'ok');
  for (const withBase of has('base.d.ts') ? [false, true] : [false]) {
    for (const f of ['bad.ts', 'bad-used.ts', 'good.ts']) {
      if (!has(f)) continue;
      const out = run([...(withBase ? [`${name}/base.d.ts`] : []), `${name}/${f}`]);
      const lines = fs.readFileSync(`${name}/${f}`, 'utf8').split('\n');
      const total = lines.filter(l => /^\/\/ #\d+$/.test(l)).length;
      const hit = new Set(), rest = [];
      for (const e of out.split('\n').filter(l => /error TS/.test(l))) {
        const m = e.match(/\((\d+),\d+\): error/);
        let i = m && e.includes(`${name}/${f}`) ? +m[1] - 1 : -1;
        while (i >= 0 && !/^\/\/ #\d+$/.test(lines[i])) i--;
        if (i >= 0) hit.add(+lines[i].slice(4)); else rest.push(e);
      }
      console.log(` ${withBase ? 'base' : 'none'} ${f}: ${hit.size}/${total} [${[...hit]}]`);
      for (const e of out.split('\n').filter(l => /error TS/.test(l))) console.log('    ' + e.replace(/^.*?out\/chunk-2\//, '').slice(0, 230));
    }
  }
}
