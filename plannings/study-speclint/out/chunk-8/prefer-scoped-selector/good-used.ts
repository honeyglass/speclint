declare const element: Element;
{ const result: NodeListOf<Element> = element.querySelectorAll(':scope .outer .inner'); }
{ const result: Element | null = element.querySelector('.a, b'); }
{ const result: NodeListOf<Element> = document.querySelectorAll('.outer .inner'); }
{ const result: NodeListOf<Element> = element.shadowRoot!.querySelectorAll('.outer .inner'); }
export {};
