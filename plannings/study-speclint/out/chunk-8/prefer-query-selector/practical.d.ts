// Documents only: an element may be nullish, and `element?.getElementsByTagName()` is allowed.
// The plain signature stands last: a method passed as a value takes its type from it.
interface Document {
  getElementById(elementId: string): Refused<'unicorn/prefer-query-selector: use .querySelector().'>;
  getElementById(elementId: string): HTMLElement | null;
  getElementsByClassName(classNames: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByClassName(classNames: string): HTMLCollectionOf<Element>;
  getElementsByTagName(qualifiedName: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByTagName(qualifiedName: string): HTMLCollectionOf<Element>;
  getElementsByName(elementName: string): Refused<'unicorn/prefer-query-selector: use .querySelectorAll().'>;
  getElementsByName(elementName: string): NodeListOf<HTMLElement>;
}
