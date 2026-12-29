declare const promise: Promise<void>;
declare function cleanupSynchronously(): void;
declare function logCleanupError(error: unknown): void;
{
	promise.finally(() => {
		cleanupSynchronously();
	});
}
{
	function cleanup() {}

	promise.finally(cleanup);
}
{
	const cleanup: () => Promise<void> = async () => {};
	const result: Promise<void> = promise.finally(() => {
		return cleanup().catch(error => {
			logCleanupError(error);
		});
	});
}
export {};
