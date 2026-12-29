declare const parentNode: HTMLElement, referenceNode: HTMLElement, node: HTMLElement;
declare const newNode: HTMLElement, oldNode: HTMLElement;
const a: HTMLElement = parentNode.replaceChild(newNode, oldNode);
const b: HTMLElement = parentNode.insertBefore(newNode, oldNode);
const c: HTMLElement = parentNode.insertBefore(newNode, parentNode.firstChild);
const d: HTMLElement = parentNode.insertBefore(newNode, null);
const e: Element | null = referenceNode.insertAdjacentElement('beforebegin', newNode);
const f: Element | null = referenceNode.insertAdjacentElement('afterbegin', newNode);
const g: Element | null = referenceNode.insertAdjacentElement('beforeend', newNode);
const h: Element | null = referenceNode.insertAdjacentElement('afterend', newNode);
while (node.firstChild) {
	node.firstChild.remove();
}
export { a, b, c, d, e, f, g, h };
