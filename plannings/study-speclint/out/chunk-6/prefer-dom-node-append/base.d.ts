interface Node {
	appendChild<T extends Node>(node: T): Refused<'unicorn/prefer-dom-node-append: use .append() instead of .appendChild().'>;
}
