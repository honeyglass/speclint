interface QueryResult {
  readonly queryResult: true;
}
interface ParentNode {
  querySelector(this: QueryResult, selectors: string): Refused<'unicorn/better-dom-traversing: merge the selectors into one querySelector() call.'>;
  querySelector(selectors: string): (Element & QueryResult) | null;
}
