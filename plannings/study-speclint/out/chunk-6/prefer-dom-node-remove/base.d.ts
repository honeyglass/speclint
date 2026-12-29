interface Node {
	removeChild<T extends Node>(child: T): Refused<'unicorn/prefer-dom-node-remove: call child.remove() instead of parent.removeChild(child).'>;
}
