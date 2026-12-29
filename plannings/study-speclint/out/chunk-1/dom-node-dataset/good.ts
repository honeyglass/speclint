declare const element: HTMLElement;
{
  const {unicorn} = element.dataset;
}
element.dataset.unicorn = '🦄';
delete element.dataset.unicorn;
{
  const hasUnicorn = Object.hasOwn(element.dataset, 'unicorn');
}
{
  const foo = element.getAttribute('foo');
}
element.setAttribute('not-dataset', '🦄');
element.removeAttribute('not-dataset');
{
  const hasFoo = element.hasAttribute('foo');
}
export {};
