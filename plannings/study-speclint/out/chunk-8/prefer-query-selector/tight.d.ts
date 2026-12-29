// Only a literal argument on a document: a wide string, as map() or bind() gives it, keeps the
// real type.
interface Document {
  getElementsByClassName<S extends string>(
    this: Document,
    classNames: S,
  ): string extends S ? HTMLCollectionOf<Element> : Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByTagName<S extends string>(
    this: Document,
    qualifiedName: S,
  ): string extends S ? HTMLCollectionOf<Element> : Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByName<S extends string>(
    this: Document,
    elementName: S,
  ): string extends S ? NodeListOf<HTMLElement> : Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
}
