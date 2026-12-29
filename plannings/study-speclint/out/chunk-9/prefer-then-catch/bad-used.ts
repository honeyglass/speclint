export {};
declare const url: string;
declare function log(value: unknown): void;
// #1
const a: Promise<any> = fetch(url).then(
	response => JSON.parse(response as any),
	error => {
		log(error);
	},
);
