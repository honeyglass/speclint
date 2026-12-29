// 3. a foreign class: an overload merged onto the global Error
type Literal<T extends string, Who extends string> = {} extends Record<T, never>
  ? `${Who}: the text must be a literal. Got '${T}'.`
  : T;
interface ErrorConstructor {
  new <T extends string>(message: Literal<T, 'Error'>): Error;
}
declare const name: string;
const a = new Error('The file is missing');
const b = new Error(`The file ${name} is missing`);
export { a, b };
