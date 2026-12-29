declare const array: string[];
declare const item: string;
declare function process(value: string): void;
// stands in for: import Queue from 'yocto-queue';
declare class Queue { enqueue(value: string): void; dequeue(): string | undefined; }
for (const item of array) {
	process(item);
}
const queue = new Queue();
queue.enqueue(item);
queue.dequeue();
export {};
