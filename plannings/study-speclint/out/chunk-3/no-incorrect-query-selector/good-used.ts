const form: HTMLFormElement | null = document.querySelector('form');
const byId: Element | null = document.querySelector('#foo');
const some: boolean = document.querySelectorAll('.item').length > 0;
const elements: NodeListOf<Element> = document.querySelectorAll('.item');
const none: boolean = document.querySelectorAll('.item').length === 0;
const missing: boolean = document.querySelector('.item') === null;
export {};
