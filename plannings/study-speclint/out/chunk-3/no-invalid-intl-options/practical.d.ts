type IsAny<T> = 0 extends 1 & T ? true : false;
type IsUnion<T, U = T> = T extends unknown ? [U] extends [T] ? false : true : never;
type IsOneLiteral<T> = IsAny<T> extends true ? false : IsUnion<T> extends true ? false
  : T extends string ? {} extends Record<T, 1> ? false : true : false;
type NoCurrency<O> = IsAny<O> extends true ? never
  : 'currency' extends keyof O ? never
  : O extends { readonly style: 'currency' } ? IsOneLiteral<O['style']> extends true ? unknown : never : never;
// Options of which not one is known: a misspelled name.
type NoneKnown<O, Options> = string extends keyof O ? never
  : [keyof O] extends [never] ? never
  : [Extract<keyof O, keyof Options>] extends [never] ? O extends readonly unknown[] ? never : unknown : never;
type Part = 'weekday' | 'era' | 'year' | 'month' | 'day' | 'dayPeriod' | 'hour' | 'minute' | 'second' | 'timeZoneName';
type HasPart<O> = true extends { [K in Part]: K extends keyof O ? {} extends Pick<O, K> ? false : true : false }[Part] ? true : false;
type StyleAndPart<O> = string extends keyof O ? never
  : O extends { readonly dateStyle: 'full' | 'long' | 'medium' | 'short' }
    ? HasPart<O> extends true ? IsOneLiteral<O['dateStyle']> extends true ? unknown : never : never
    : never;

declare namespace Intl {
  interface NumberFormatConstructor {
    new <const O extends object>(locales: Intl.LocalesArgument, options: O & NoCurrency<O>):
      IsAny<O> extends true ? Intl.NumberFormat : Refused<'unicorn/no-invalid-intl-options: style "currency" needs the currency option.'>;
    new <const O extends object>(locales: Intl.LocalesArgument, options: O & NoneKnown<O, Intl.NumberFormatOptions>):
      IsAny<O> extends true ? Intl.NumberFormat : Refused<'unicorn/no-invalid-intl-options: none of these is an option of Intl.NumberFormat; check the spelling.'>;
  }
  interface DateTimeFormatConstructor {
    new <const O extends object>(locales: Intl.LocalesArgument, options: O & StyleAndPart<O>):
      IsAny<O> extends true ? Intl.DateTimeFormat : Refused<'unicorn/no-invalid-intl-options: dateStyle cannot be combined with a date or time part.'>;
  }
}
