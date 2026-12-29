declare const style: 'currency' | 'decimal';
declare const stored: Intl.NumberFormatOptions;
class Price extends Intl.NumberFormat {}
const a: Intl.NumberFormat = new Intl.NumberFormat('en', {style});
const b: Intl.NumberFormat = new Intl.NumberFormat('en', stored);
const c: Intl.NumberFormat = new Price('en', {style: 'percent'});
const d: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', {dateStyle: 'short', timeStyle: 'short'});
const e: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', {year: 'numeric', month: 'long'});
let f: InstanceType<typeof Intl.NumberFormat> = new Intl.NumberFormat('en');
declare const bare: {style: 'currency'};
declare const roomy: {maximumFractionDigits: number; label: string};
const g: Intl.NumberFormat = new Intl.NumberFormat('en', bare);
const h: Intl.NumberFormat = new Intl.NumberFormat('en', roomy);
const i: Intl.NumberFormat = new Intl.NumberFormat('en', {});
export {};
