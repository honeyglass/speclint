interface Map<K, V> {
	entries(): Refused<'unicorn/prefer-direct-iteration: iterate the Map itself.'> & { next(): IteratorResult<[K, V]> };
}
interface FormData {
	entries(): Refused<'unicorn/prefer-direct-iteration: iterate the FormData itself.'> & { next(): IteratorResult<[string, FormDataEntryValue]> };
}
interface URLSearchParams {
	entries(): Refused<'unicorn/prefer-direct-iteration: iterate the URLSearchParams itself.'> & { next(): IteratorResult<[string, string]> };
}
interface Array<T> {
	values(): Refused<'unicorn/prefer-direct-iteration: iterate the array itself.'> & { next(): IteratorResult<T> };
}
interface Set<T> {
	values(): Refused<'unicorn/prefer-direct-iteration: iterate the Set itself.'> & { next(): IteratorResult<T> };
	keys(): Refused<'unicorn/prefer-direct-iteration: iterate the Set itself.'> & { next(): IteratorResult<T> };
}
