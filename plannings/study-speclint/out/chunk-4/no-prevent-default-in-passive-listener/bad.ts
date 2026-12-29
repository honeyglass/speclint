declare const element: HTMLElement;
declare function save(): Promise<void>;
element.addEventListener('wheel', event => {
	event.preventDefault();
}, {passive: true});
element.addEventListener('click', async event => {
	event.preventDefault();
	await save();
}, {passive: true});
export {};
