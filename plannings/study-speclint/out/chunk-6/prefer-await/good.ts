declare const promise: Promise<string>;
declare function transform(value: string): number;
declare function handleError(error: unknown): Promise<void>;
declare function cleanup(): Promise<void>;
export {};
{
	async function run(promise: Promise<string>): Promise<number> {
		const value = await promise;
		return transform(value);
	}
}
(async () => {
	const value = await promise;
	alert(value);
})();
void (async () => {
	try {
		await promise;
	} catch (error) {
		await handleError(error);
	}
})();
async function handled() {
	try {
		await promise;
	} catch (error) {
		await handleError(error);
	}
}
void promise.catch(handleError);
class Loader {
	asset: Promise<{ prepare(): void }>;
	constructor(source: Promise<{ prepare(): void }>) {
		this.asset = (async () => {
			const raw = await source;
			raw.prepare();
			return raw;
		})();
	}
}
async function final() {
	try {
		await promise;
	} finally {
		await cleanup();
	}
}
