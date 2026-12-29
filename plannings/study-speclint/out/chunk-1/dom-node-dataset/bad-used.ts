declare const element: HTMLElement;
const unicorn: string | null = element.getAttribute('data-unicorn');
const hasUnicorn: boolean = element.hasAttribute('data-unicorn');
export { unicorn, hasUnicorn };
