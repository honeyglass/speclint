interface Element {
  getAttribute(name: `data-${string}`): Refused<'unicorn/dom-node-dataset: read element.dataset instead.'>;
  hasAttribute(name: `data-${string}`): Refused<'unicorn/dom-node-dataset: use Object.hasOwn(element.dataset, name) instead.'>;
  setAttribute(name: `data-${string}`, value: string): Refused<'unicorn/dom-node-dataset: write element.dataset instead.'>;
  removeAttribute(name: `data-${string}`): Refused<'unicorn/dom-node-dataset: delete from element.dataset instead.'>;
}
