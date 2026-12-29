// technique 2: the message is a string literal type, with the offending type inside it
type Literal<T extends string> = {} extends Record<T, never>
  ? `RefusalError: the text must be a literal, so that it can be searched. Got '${T}'. Put the variable part into 'cause' instead.`
  : T;
declare function refuse<T extends string>(text: Literal<T>): never;

declare const name: string;
declare const text: string;
refuse('The file is missing');
refuse(`The file ${name} is missing`);
refuse(text);
export {};
