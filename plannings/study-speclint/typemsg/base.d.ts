/**
 * A value that JSON.parse answered and nothing has checked yet.
 * Call `parseJson(text, schema)` from 'core/json.ts' instead: it checks the value against a schema.
 */
interface Unchecked_JSON_value__call_parseJson_from_core_json_ts_instead {
  readonly unchecked: unique symbol;
}
interface JSON {
  parse(text: string): Unchecked_JSON_value__call_parseJson_from_core_json_ts_instead;
}
