type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type IsOneLiteral<T> = IsAny<T> extends true ? false : IsUnion<T> extends true ? false
  : T extends string ? {} extends Record<T, 1> ? false : true : false;
type NoCurrency<O> = IsAny<O> extends true ? never
  : 'currency' extends keyof O ? never
  : O extends { readonly style: 'currency' } ? IsOneLiteral<O['style']> extends true ? unknown : never : never;
type Part = 'weekday' | 'era' | 'year' | 'month' | 'day' | 'dayPeriod' | 'hour' | 'minute' | 'second' | 'timeZoneName';
type StyleAndPart<O> = IsAny<O> extends true ? never
  : [keyof O] extends ['dateStyle' | 'timeStyle' | Part]
    ? O extends { readonly dateStyle: 'full' | 'long' | 'medium' | 'short' }
      ? Extract<keyof O, Part> extends never ? never : IsOneLiteral<O['dateStyle']> extends true ? unknown : never
      : never
    : never;

declare namespace Intl {
  interface NumberFormatConstructor {
    new <const O extends object>(locales: Intl.LocalesArgument, options: O & NoCurrency<O>):
      IsAny<O> extends true ? Intl.NumberFormat : Refused<'unicorn/no-invalid-intl-options: style "currency" needs the currency option.'>;
  }
  interface DateTimeFormatConstructor {
    new <const O extends object>(locales: Intl.LocalesArgument, options: O & StyleAndPart<O>):
      IsAny<O> extends true ? Intl.DateTimeFormat : Refused<'unicorn/no-invalid-intl-options: dateStyle cannot be combined with a date or time part.'>;
  }
}
