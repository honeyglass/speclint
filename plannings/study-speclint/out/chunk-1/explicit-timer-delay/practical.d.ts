// The second signature of each pair restates the DOM library's, so that
// ReturnType<typeof setTimeout> stays number.
declare function setTimeout(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in setTimeout(callback, 0).'>;
declare function setTimeout(handler: TimerHandler, timeout?: number, ...arguments: any[]): number;
declare function setInterval(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in setInterval(callback, 0).'>;
declare function setInterval(handler: TimerHandler, timeout?: number, ...arguments: any[]): number;
interface WindowOrWorkerGlobalScope {
  setTimeout(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in window.setTimeout(callback, 0).'>;
  setTimeout(handler: TimerHandler, timeout?: number, ...arguments: any[]): number;
  setInterval(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in window.setInterval(callback, 0).'>;
  setInterval(handler: TimerHandler, timeout?: number, ...arguments: any[]): number;
}
