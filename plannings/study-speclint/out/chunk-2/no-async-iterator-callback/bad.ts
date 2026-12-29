/// <reference lib="esnext.iterator" />
type Value = { isAllowed: boolean };
declare const values: Value[];
declare function isAllowed(value: Value): Promise<boolean>;
declare function save(value: Value): Promise<void>;
declare function getChildren(value: Value): Value[];
Iterator.from(values).filter(async value => isAllowed(value));

Iterator.from(values).some(async value => isAllowed(value));

Iterator.from(values).every(async value => isAllowed(value));

Iterator.from(values).find(async value => isAllowed(value));

Iterator.from(values).forEach(async value => {
	await save(value);
});

Iterator.from(values).flatMap(async value => getChildren(value));
export {};
