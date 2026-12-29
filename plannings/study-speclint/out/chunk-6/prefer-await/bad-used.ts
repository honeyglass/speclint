declare const promise: Promise<string>;
declare function transform(value: string): number;
declare function handleError(error: unknown): void;
declare function cleanup(): void;
export {};
{
	async function run(promise: Promise<string>) {
		const result: Promise<number> = promise.then(value => {
			return transform(value);
		});
		return result;
	}
}
{ const result: Promise<string | void> = promise.catch(handleError); }
{ const result: Promise<string> = promise.finally(cleanup); }
