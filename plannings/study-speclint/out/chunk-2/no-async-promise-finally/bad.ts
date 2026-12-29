declare const promise: Promise<void>;
{
	const cleanup: () => Promise<void> = async () => {};
	promise.finally(async () => {
		await cleanup();
	});
}
{
	async function cleanup() {}

	promise.finally(cleanup);
}
export {};
