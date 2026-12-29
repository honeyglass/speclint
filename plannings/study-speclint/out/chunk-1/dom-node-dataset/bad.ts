declare const element: HTMLElement;
{
  const unicorn = element.getAttribute('data-unicorn');
}
element.setAttribute('data-unicorn', '🦄');
element.removeAttribute('data-unicorn');
{
  const hasUnicorn = element.hasAttribute('data-unicorn');
}
export {};
