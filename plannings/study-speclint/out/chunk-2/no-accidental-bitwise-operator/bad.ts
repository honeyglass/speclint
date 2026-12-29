declare const object: { property: boolean };
declare let options: { depth?: number } | undefined;
declare let input: string;
if (object & object.property) {
	// …
}
options = options | {};
input |= '';
export {};
