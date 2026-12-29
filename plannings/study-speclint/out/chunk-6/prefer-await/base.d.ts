interface Promise<T> {
	then<R = T>(onfulfilled?: ((value: T) => R | PromiseLike<R>) | null, onrejected?: ((reason: any) => unknown) | null): Refused<'unicorn/prefer-await: await the promise instead of .then().'>;
	catch(onrejected?: ((reason: any) => unknown) | null): Refused<'unicorn/prefer-await: use try/catch with await instead of .catch().'>;
	finally(onfinally?: (() => void) | null): Refused<'unicorn/prefer-await: use try/finally with await instead of .finally().'>;
}
