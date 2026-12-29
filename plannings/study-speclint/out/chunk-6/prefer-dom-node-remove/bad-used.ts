declare const element: HTMLElement & { parentNode: HTMLElement };
declare const button: HTMLElement & { parentNode: HTMLElement };
export {};
{ const removed: HTMLElement = element.parentNode.removeChild(element); }
{ const removed: HTMLElement = button.parentNode.removeChild(button); }
class Modal extends HTMLElement {
	declare parentNode: HTMLElement;
	close() {
		const removed: Modal = this.parentNode.removeChild(this);
	}
}
