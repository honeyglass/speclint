export {};
// #1
const a: string = new URL('https://example.com').toString();
// #2
const url = new URL('https://example.com');
const b: string = String(url);
// #3
function stringify(url: URL) {
	const c: string = url.toString();
	return c;
}
