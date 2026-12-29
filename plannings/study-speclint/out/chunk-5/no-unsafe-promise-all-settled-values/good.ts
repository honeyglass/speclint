declare const promises: Promise<number>[];
declare const results: PromiseSettledResult<number>[];
async function a() {
  const values = (await Promise.allSettled(promises))
	.filter(result => result.status === 'fulfilled')
	.map(result => result.value);
}
{ const values = Promise.allSettled(promises).then(results =>
	results.map(result => result.status === 'fulfilled' ? result.value : undefined)
); }
{
const isFulfilled = <T>(result: PromiseSettledResult<T>): result is PromiseFulfilledResult<T> => result.status === 'fulfilled';
const values = results.filter(isFulfilled).map(result => result.value);
}
export {};
