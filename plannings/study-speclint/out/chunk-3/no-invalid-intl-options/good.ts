const a: Intl.NumberFormat = new Intl.NumberFormat('en', {maximumFractionDigits: 2});
const b: Intl.NumberFormat = new Intl.NumberFormat('en', {style: 'currency', currency: 'USD'});
const c: Intl.DateTimeFormat = new Intl.DateTimeFormat('en', {dateStyle: 'short'});
export {a, b, c};
