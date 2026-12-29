declare const element: HTMLElement;
declare const child: HTMLElement;
declare const parent: HTMLElement;
declare const child1: HTMLElement;
declare const child2: HTMLElement;
declare const child3: HTMLElement;
declare const container: HTMLElement;
declare const divElement: HTMLDivElement;
export {};
{ const result: HTMLElement = element.appendChild(child); }
{ const result: HTMLElement = parent.appendChild(child1); }
{ const result: HTMLElement = parent.appendChild(child2); }
{ const result: HTMLElement = parent.appendChild(child3); }
{ const result: HTMLDivElement = container.appendChild(divElement); }
