/// <reference lib="esnext.iterator" />
type Value = { isAllowed: boolean };
declare const values: Value[];
declare function isAllowed(value: Value): Promise<boolean>;
declare function save(value: Value): Promise<void>;
declare function transform(value: Value): Promise<Value>;
declare function getAmount(value: Value): Promise<number>;
async function main() {
	Iterator.from(values).filter(value => value.isAllowed);

	for (const value of values) {
		await save(value);
	}

	const allowedValues: Value[] = [];
	for (const value of values) {
		if (await isAllowed(value)) {
			allowedValues.push(value);
		}
	}

	const results = await Promise.all(
		Iterator.from(values).map(async value => transform(value))
	);

	const total = await Iterator.from(values).reduce(
		async (sum, value) => (await sum) + (await getAmount(value)),
		Promise.resolve(0)
	);
}
export {};
