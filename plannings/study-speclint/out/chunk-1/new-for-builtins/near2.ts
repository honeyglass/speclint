const twice = (clock: DateConstructor): string => clock() + clock();
const fill = (make: ArrayConstructor, size: number): unknown[] => make(size);
class Stamp extends Date {}
const stamp: Date = new Stamp();
export {};
