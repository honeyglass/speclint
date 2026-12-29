declare const object: { property: boolean };
declare let options: { depth?: number } | undefined;
declare let input: string;
declare const flags: number;
declare const MASK: number;
declare const value: number;
if (object && object.property) {
	// …
}
options = options || {};
input ||= '';
const masked = flags & MASK;
const truncated = value | 0;
export {};
