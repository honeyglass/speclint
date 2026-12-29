declare const element: HTMLElement;
declare const button: HTMLElement;
export {};
element.remove();
button.remove();
class Modal extends HTMLElement {
	close() {
		this.remove();
	}
}
