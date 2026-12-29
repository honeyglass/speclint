type Literal<T extends string, Who extends string> = {} extends Record<T, never>
  ? `${Who}: the text must be a literal, so that it can be searched. Got '${T}'. Put the variable part into 'cause' instead.`
  : T;
declare const name: string;

// 1. an own class: the helper stands in the constructor
class RefusalError<T extends string> extends Error {
  constructor(options: { message: Literal<T, 'RefusalError'>; cause?: unknown }) { super(options.message); }
}
new RefusalError({ message: 'The file is missing', cause: name });
new RefusalError({ message: `The file ${name} is missing` });

// 2. an own method and an own plain function reuse the same helper
class Logger { warn<T extends string>(text: Literal<T, 'Logger.warn'>) { return text; } }
new Logger().warn(`slow: ${name}`);
const fail = <T extends string>(text: Literal<T, 'fail'>) => text;
fail(name);
export {};
