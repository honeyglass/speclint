export {};
// #1
new URL('https://example.com').href;
// #2
const url = new URL('https://example.com');
url.href;
// #3
function stringify(url: URL) {
	return url.href;
}
