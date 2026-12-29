declare const element: Element;
declare const isActive: boolean;
declare const suffix: string;

element.classList.add('primary active');
element.classList.remove('');
element.classList.toggle(' primary', isActive);
element.classList.replace('primary', 'active selected');
element.classList.add(`primary ${suffix}`);
export {};
