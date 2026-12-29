const length = 10;
const array: any[] = new Array(length);
declare const onlyElement: string;
const array2: string[] = new Array(onlyElement);
const items = ['foo', 'bar'];
const array3: string[] = new Array(...items);
export { array, array2, array3 };
