declare const element: Element;
declare const isActive: boolean;
declare const suffix: string;

const a: boolean = element.classList.toggle(' primary', isActive);
const b: boolean = element.classList.replace('primary', 'active selected');
export {};
