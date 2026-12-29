let foo = 37.4;
console.log(Math.trunc(foo));
foo = Math.trunc(foo);
console.log(foo | 3);
console.log(~foo);
console.log(foo >> 3);
console.log(foo << 3);
console.log(foo ^ 3);
export {};
