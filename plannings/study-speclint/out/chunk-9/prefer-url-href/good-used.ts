export {};
// #1
const a: string = new URL('https://example.com').href;
// #2
const url = new URL('https://example.com');
const b: string = url.href;
// #3
function stringify(url: URL) {
	const c: string = url.href;
	return c;
}
