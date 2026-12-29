declare const parentNode: HTMLElement, referenceNode: HTMLElement, node: HTMLElement;
declare const newNode: HTMLElement, oldNode: HTMLElement;
parentNode.replaceChild(newNode, oldNode);
parentNode.insertBefore(newNode, oldNode);
parentNode.insertBefore(newNode, parentNode.firstChild);
parentNode.insertBefore(newNode, null);
referenceNode.insertAdjacentText('beforebegin', 'text');
referenceNode.insertAdjacentText('afterbegin', 'text');
referenceNode.insertAdjacentText('beforeend', 'text');
referenceNode.insertAdjacentText('afterend', 'text');
referenceNode.insertAdjacentElement('beforebegin', newNode);
referenceNode.insertAdjacentElement('afterbegin', newNode);
referenceNode.insertAdjacentElement('beforeend', newNode);
referenceNode.insertAdjacentElement('afterend', newNode);
while (node.firstChild) {
	node.firstChild.remove();
}
export {};
