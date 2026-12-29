declare function getSomeNumber(): number;
export {};
{ const bigint: bigint = 1n; }
{ const large: bigint = 9007199254740991n; }
{ const hex: bigint = 0xFFn; }
{ const computed: bigint = BigInt(getSomeNumber()); }
{ const astronomicalNumber: bigint = 999999999999999999999999n; }
