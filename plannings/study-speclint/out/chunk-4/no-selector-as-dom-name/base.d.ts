interface DOMTokenList {
  add(token: `.${string}`): Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.add(), without ".".'>;
  remove(token: `.${string}`): Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.remove(), without ".".'>;
  contains(token: `.${string}`): Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.contains(), without ".".'>;
  toggle(token: `.${string}`, force?: boolean): Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.toggle(), without ".".'>;
  replace(token: `.${string}`, newToken: string): Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to classList.replace(), without ".".'>;
}
interface Document {
  getElementsByClassName(classNames: `.${string}`): Refused<'unicorn/no-selector-as-dom-name: pass the raw class name to getElementsByClassName(), without ".".'>;
  getElementById(elementId: `#${string}`): Refused<'unicorn/no-selector-as-dom-name: pass the raw ID to getElementById(), without "#".'>;
}
