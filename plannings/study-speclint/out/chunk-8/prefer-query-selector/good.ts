const singleClassName = 'foo';
document.querySelector('#foo');
document.querySelectorAll('.foo');
document.querySelectorAll('.foo.bar');
document.querySelectorAll('main');
document.querySelectorAll(`.${CSS.escape(singleClassName)}`);
document.querySelector('form');
export {};
