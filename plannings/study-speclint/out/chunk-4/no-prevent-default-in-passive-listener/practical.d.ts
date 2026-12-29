type PassiveEvent<E> = Omit<E, 'preventDefault'> & {
  preventDefault(this: Refused<'unicorn/no-prevent-default-in-passive-listener: remove preventDefault() or register the listener with {passive: false}.'>): void;
};
interface HTMLElement {
  addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: PassiveEvent<HTMLElementEventMap[K]>) => unknown,
    options: AddEventListenerOptions & { passive: true },
  ): void;
}
