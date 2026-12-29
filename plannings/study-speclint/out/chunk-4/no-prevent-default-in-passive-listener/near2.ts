declare const element: HTMLElement;
declare function load(): Promise<void>;
element.addEventListener('touchstart', async event => { await load(); event.preventDefault(); }, {passive: true});
element.addEventListener('wheel', event => { event.preventDefault(); }, {passive: false});
element.addEventListener('wheel', event => { event.preventDefault(); });
export {};
