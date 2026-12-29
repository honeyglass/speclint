declare module 'yocto-queue' { export default class Queue<T = number> { enqueue(x: T): void; dequeue(): T | undefined; } }
