const a: Intl.NumberFormat = new Intl.NumberFormat('en', {maximumFractionDigit: 2});
const b: Intl.NumberFormat = new Intl.NumberFormat('en', {style: 'currency'});
const c: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', {dateStyle: 'short', year: 'numeric'});
export {};
