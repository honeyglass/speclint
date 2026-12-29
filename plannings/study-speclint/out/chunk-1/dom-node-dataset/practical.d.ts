// The names dataset inherits from Object.prototype, as the rule's source lists them.
type Inherited = `data-${'constructor' | 'has-own-property' | 'is-prototype-of' | 'property-is-enumerable' | 'to-locale-string' | 'to-string' | 'value-of' | '__proto__' | '__define-getter__' | '__define-setter__' | '__lookup-getter__' | '__lookup-setter__'}`;
// Only a finite set of data-* names: a template type such as data-${string} passes.
type DataName<N extends string> = {} extends Record<N, 1> ? never : Extract<N, Inherited> extends never ? unknown : never;

// The last signature of each method restates the library's, for ReturnType.
interface Element {
  getAttribute<N extends `data-${string}`>(name: N & DataName<N>): Refused<'unicorn/dom-node-dataset: read element.dataset instead.'>;
  getAttribute(name: string): string | null;
  hasAttribute<N extends `data-${string}`>(name: N & DataName<N>): Refused<'unicorn/dom-node-dataset: use Object.hasOwn(element.dataset, name) instead.'>;
  hasAttribute(name: string): boolean;
}
