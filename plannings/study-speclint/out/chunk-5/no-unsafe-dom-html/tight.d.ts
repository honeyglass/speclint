interface Range {
  createContextualFragment(string: string): Refused<'unicorn/no-unsafe-dom-html: use element.setHTML() or .textContent.'>;
  createContextualFragment(string: string): DocumentFragment;
}
