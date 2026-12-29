declare const jsonText: unique symbol;
type JsonText = string & { readonly [jsonText]: true };
interface JSON {
  stringify(value: any, replacer?: (this: any, key: string, value: any) => any, space?: string | number): JsonText;
}
declare var Response: {
  new (body: JsonText, init?: ResponseInit): Refused<'unicorn/prefer-response-static-json: use Response.json(data, init).'>;
};
