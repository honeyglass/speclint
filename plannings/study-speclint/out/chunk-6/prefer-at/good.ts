declare let array: string[];
declare const string: string;
declare const index: number;
declare const element: HTMLElement;
declare const elements: NodeListOf<HTMLDivElement>;
export {};
{ const foo = array.at(-1); }
{ const foo = array.at(-5); }
{ const foo = string.at(-5); }
{ const foo = string.at(index); }
{ const foo = array[100]; }
{ const foo = array.at(array.length - 1); }
{ const foo = 'x'; array[array.length - 1] = foo; }
function last() {
	return arguments[arguments.length - 1];
}
{ const foo = element.children[element.children.length - 1]; }
{ const found = document.querySelectorAll('div'); const lastElement = found[found.length - 1]; }
{ const lastElement = Array.from(elements).at(-1); }
