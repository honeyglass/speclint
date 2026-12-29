// `G` has no constraint, so that a fake written for Document or DOMTokenList stays assignable.
type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type Selector<T> = IsAny<T> extends true ? never
  : IsUnion<T> extends true ? never
  : T extends `.${string}` | `#${string}` ? {} extends Record<T, 1> ? never : unknown : never;

interface DOMTokenList {
  contains<G>(token: G & string & Selector<G>):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.contains(), without ".".'>;
  contains(token: string): boolean;
  toggle<G>(token: G & string & Selector<G>, force?: boolean):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.toggle(), without ".".'>;
  toggle(token: string, force?: boolean): boolean;
  replace<G>(token: G & string & Selector<G>, newToken: string):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.replace(), without ".".'>;
  replace<G>(token: string, newToken: G & string & Selector<G>):
    IsAny<G> extends true ? boolean : Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.replace(), without ".".'>;
  replace(token: string, newToken: string): boolean;
}
interface Document {
  getElementsByClassName<G>(classNames: G & string & Selector<G>):
    IsAny<G> extends true ? HTMLCollectionOf<Element> : Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to getElementsByClassName(), without ".".'>;
  getElementsByClassName(classNames: string): HTMLCollectionOf<Element>;
  getElementById<G>(elementId: G & string & Selector<G>):
    IsAny<G> extends true ? HTMLElement | null : Refused<'unicorn/no-selector-as-dom-name: pass the raw ID to getElementById(), without "#".'>;
  getElementById(elementId: string): HTMLElement | null;
}
