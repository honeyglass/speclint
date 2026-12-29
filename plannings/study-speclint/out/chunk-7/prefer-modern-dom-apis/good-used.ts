declare const parentNode: HTMLElement, referenceNode: HTMLElement, node: HTMLElement;
declare const newNode: HTMLElement, oldNode: HTMLElement;
oldNode.replaceWith(newNode);
oldNode.before(newNode);
parentNode.prepend(newNode);
parentNode.append(newNode);
referenceNode.after('text');
node.replaceChildren();
export {};
