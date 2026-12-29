declare namespace Intl {
  interface NumberFormatConstructor {
    new (locales: Intl.LocalesArgument, options: NumberFormatOptions & {style: 'currency'; currency?: undefined}): Refused<'unicorn/no-invalid-intl-options: style "currency" needs the currency option.'>;
  }
  interface DateTimeFormatConstructor {
    new (locales: Intl.LocalesArgument, options: DateTimeFormatOptions & {dateStyle: 'full' | 'long' | 'medium' | 'short'; year: 'numeric' | '2-digit'}): Refused<'unicorn/no-invalid-intl-options: dateStyle cannot be combined with year.'>;
  }
}
