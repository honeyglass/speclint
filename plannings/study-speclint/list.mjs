import { writeFileSync } from 'node:fs';
const plugin = (await import(process.argv[2])).default;
const rows = Object.entries(plugin.rules).map(([name, rule]) => ({
  name,
  description: rule.meta?.docs?.description ?? '',
  deprecated: Boolean(rule.meta?.deprecated),
  typed: Boolean(rule.meta?.docs?.requiresTypeChecking),
  fixable: rule.meta?.fixable ?? '',
}));
writeFileSync(process.argv[3], JSON.stringify(rows, null, 1));
const live = rows.filter(row => row.deprecated === false);
console.log('all', rows.length, 'live', live.length, 'deprecated', rows.length - live.length);
