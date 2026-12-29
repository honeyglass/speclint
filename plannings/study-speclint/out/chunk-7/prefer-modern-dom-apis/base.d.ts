interface Node {
  replaceChild(node: Node, child: Node): Refused<'unicorn/prefer-modern-dom-apis: use oldNode.replaceWith(newNode).'>;
  insertBefore(node: Node, child: Node | null): Refused<'unicorn/prefer-modern-dom-apis: use .before(), .prepend() or .append().'>;
}
interface Element {
  insertAdjacentElement(where: InsertPosition, element: Element): Refused<'unicorn/prefer-modern-dom-apis: use .before(), .prepend(), .append() or .after().'>;
  insertAdjacentText(where: InsertPosition, data: string): Refused<'unicorn/prefer-modern-dom-apis: use .before(), .prepend(), .append() or .after().'>;
}
