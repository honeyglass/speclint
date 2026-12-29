const board = Array.from({ length: 9 });
const marks: unknown[] = board.fill('-');
const clear = (cells: unknown[]): unknown[] => cells.fill(0);
const cleared: unknown[] = clear(Array.from({ length: 3 }));
export {};
