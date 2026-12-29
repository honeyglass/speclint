interface Node {
  appendChild<T extends Node, Rest extends unknown[] = []>(node: T, ...rest: Rest): Rest extends [] ? Refused<'unicorn/prefer-dom-node-append: use .append() instead of .appendChild().'> : T;
}
