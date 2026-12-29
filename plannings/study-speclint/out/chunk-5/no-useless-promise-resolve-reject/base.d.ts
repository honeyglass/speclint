type Wrapped<T> = Promise<T> & { readonly wrapped: true };
type WrapRefused = Refused<'unicorn/no-useless-promise-resolve-reject: return the value or throw the error.'>;
interface PromiseConstructor {
  resolve<T>(value: T): Wrapped<Awaited<T>>;
  reject<T = never>(reason?: any): Wrapped<T>;
}
interface Promise<T> {
  then<U>(onfulfilled: (value: T) => Wrapped<U>): WrapRefused;
  catch<U>(onrejected: (reason: any) => Wrapped<U>): WrapRefused;
  finally(onfinally: () => Wrapped<unknown>): WrapRefused;
}
