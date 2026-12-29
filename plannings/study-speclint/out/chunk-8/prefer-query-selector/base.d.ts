interface Element {
  getElementsByClassName(classNames: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByTagName(qualifiedName: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
}
interface Document {
  getElementById(elementId: string): Refused<'unicorn/prefer-query-selector: use .querySelector().'>;
  getElementsByClassName(classNames: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByTagName(qualifiedName: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByName(elementName: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
}
