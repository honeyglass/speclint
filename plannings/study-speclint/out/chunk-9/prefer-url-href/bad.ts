export {};
// #1
new URL('https://example.com').toString();
// #2
const url = new URL('https://example.com');
String(url);
// #3
function stringify(url: URL) {
	return url.toString();
}
