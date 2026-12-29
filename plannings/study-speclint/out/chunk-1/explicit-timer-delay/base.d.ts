declare function setTimeout(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in setTimeout(callback, 0).'>;
declare function setInterval(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in setInterval(callback, 0).'>;
interface WindowOrWorkerGlobalScope {
  setTimeout(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in window.setTimeout(callback, 0).'>;
  setInterval(handler: () => void): Refused<'unicorn/explicit-timer-delay: pass the delay, as in window.setInterval(callback, 0).'>;
}
