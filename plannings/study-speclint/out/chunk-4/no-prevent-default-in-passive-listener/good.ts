declare const element: HTMLElement;
element.addEventListener('wheel', event => {
	event.preventDefault();
}, {passive: false});
element.addEventListener('wheel', event => {
	console.log(event.deltaY);
}, {passive: true});
export {};
