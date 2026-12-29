const PANEL = '#panel';
const panels: number = document.querySelectorAll(PANEL).length;
const list = document.querySelectorAll('.item');
const first: Element | undefined = list[0];
const second: Element | null = list.item(0);
const byParameter = (id: '#panel'): number => document.querySelectorAll(id).length;
const generic = <K extends string>(selector: K): number => document.querySelectorAll(selector).length;
const forms: NodeListOf<HTMLFormElement> = document.querySelectorAll('form');
export {};
