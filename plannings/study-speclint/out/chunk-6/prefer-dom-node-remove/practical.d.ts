interface Node {
  removeChild<T extends Node, Rest extends unknown[] = []>(child: T, ...rest: Rest): Rest extends [] ? Refused<'unicorn/prefer-dom-node-remove: call child.remove() instead of parent.removeChild(child).'> : T;
}
