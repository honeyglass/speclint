declare const element: HTMLElement & { parentNode: HTMLElement };
declare const button: HTMLElement & { parentNode: HTMLElement };
export {};
element.parentNode.removeChild(element);
button.parentNode.removeChild(button);
class Modal extends HTMLElement {
	declare parentNode: HTMLElement;
	close() {
		this.parentNode.removeChild(this);
	}
}
