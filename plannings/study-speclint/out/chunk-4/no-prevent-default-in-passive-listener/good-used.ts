declare const element: HTMLElement;
const a: void = element.addEventListener('wheel', event => { event.preventDefault(); }, {passive: false});
const b: void = element.addEventListener('wheel', event => { console.log(event.deltaY); }, {passive: true});
export {};
