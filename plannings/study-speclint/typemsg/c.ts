// technique 3: a rule on an object's shape, the message names the wrong key
type OnlyKnown<T, Allowed, List extends string> = {
  [K in keyof T]: K extends keyof Allowed ? T[K] : `Unknown option '${K & string}'. Allowed: ${List}.`;
};
type Options = { file: string; helper: string };
declare function configure<T extends Options>(options: OnlyKnown<T, Options, 'file, helper'>): void;

configure({ file: 'core/json.ts', helper: 'parseJson' });
configure({ file: 'core/json.ts', helper: 'parseJson', helpr: 'x' });
export {};
