declare const someTag: string;
declare const someName: string;
const singleClassName = 'foo';
{ const result: HTMLElement | null = document.getElementById('foo'); }
{ const result: HTMLCollectionOf<Element> = document.getElementsByClassName('foo'); }
{ const result: HTMLCollectionOf<Element> = document.getElementsByClassName('foo bar'); }
{ const result: HTMLCollectionOf<HTMLElement> = document.getElementsByTagName('main'); }
{ const result: HTMLCollectionOf<Element> = document.getElementsByClassName(singleClassName); }
{ const result: HTMLFormElement | undefined = document.getElementsByTagName('form')[0]; }
{ const result: HTMLElement | null = document.getElementById('foo'); }
{ const result: HTMLCollectionOf<Element> = document.getElementsByClassName('foo'); }
{ const result: HTMLCollectionOf<Element> = document.getElementsByTagName(someTag); }
{ const result: NodeListOf<HTMLElement> = document.getElementsByName(someName); }
export {};
