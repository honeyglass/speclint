declare const promise: Promise<void>;
{
	const cleanup: () => Promise<void> = async () => {};
	const result: Promise<void> = promise.finally(async () => {
		await cleanup();
	});
}
{
	async function cleanup() {}

	const result: Promise<void> = promise.finally(cleanup);
}
export {};
