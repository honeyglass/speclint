declare const promise: Promise<string>;
declare function transform(value: string): number;
declare function handleError(error: unknown): void;
declare function cleanup(): void;
export {};
{
	async function run(promise: Promise<string>) {
		return promise.then(value => {
			return transform(value);
		});
	}
}
promise.catch(handleError);
promise.finally(cleanup);
