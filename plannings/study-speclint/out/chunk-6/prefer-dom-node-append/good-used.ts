declare const element: HTMLElement;
declare const child: HTMLElement;
declare const parent: HTMLElement;
declare const child1: HTMLElement;
declare const child2: HTMLElement;
declare const child3: HTMLElement;
declare const container: HTMLElement;
declare const divElement: HTMLDivElement;
export {};
{ const result: void = element.append(child); }
{ const result: void = parent.append(child1, child2, child3); }
{ const result: void = container.append(divElement, 'Some text content'); }
