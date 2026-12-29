declare const element: Element;
declare const isActive: boolean;
declare const suffix: string;

element.classList.add('primary', 'active');
element.classList.remove('primary');
element.classList.toggle('primary', isActive);
element.classList.replace('primary', 'active');
element.classList.add('primary', suffix);
const a: boolean = element.classList.toggle('primary', isActive);
const b: boolean = element.classList.replace('primary', 'active');
export {a, b};
