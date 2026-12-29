const a: HTMLFormElement | undefined = document.querySelectorAll('form')[0];
const b: unknown = document.querySelectorAll('form').at(0);
const c: NodeListOf<Element> = document.querySelectorAll('#foo');
if (document.querySelectorAll('.item')) {}
{
const elements = document.querySelectorAll('.item');
if (elements) {}
}
const f: boolean = document.querySelectorAll('.item') === null;
const g: boolean = document.querySelector('.item') === undefined;
export {};
