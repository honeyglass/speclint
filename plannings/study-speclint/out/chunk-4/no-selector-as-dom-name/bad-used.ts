declare const element: HTMLElement;
const a: boolean = element.classList.contains('.selected');
const b: boolean = element.classList.toggle('.expanded');
const c: boolean = element.classList.replace('.old', '.new');
const d: HTMLCollectionOf<Element> = document.getElementsByClassName('.item');
const e: HTMLElement | null = document.getElementById('#app');
export { a, b, c, d, e };
