declare const item: string;
declare class Queue { enqueue(value: string): void; dequeue(): string | undefined; }
const queue: Queue = new Queue();
const next: string | undefined = queue.dequeue();
export {};
