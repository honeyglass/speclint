/// <reference lib="esnext.temporal" />
declare namespace Temporal {
  interface ZonedDateTime {
    toString(): string & { readonly fromTemporal: true };
    toJSON(): string & { readonly fromTemporal: true };
  }
  interface PlainDateTime {
    toString(): string & { readonly fromTemporal: true };
    toJSON(): string & { readonly fromTemporal: true };
  }
  interface InstantConstructor {
    from(item: ZonedDateTime): Refused<'unicorn/prefer-temporal-conversion: use .toInstant().'>;
  }
  interface PlainDateConstructor {
    from(item: ZonedDateTime | PlainDateTime | (string & { readonly fromTemporal: true })): Refused<'unicorn/prefer-temporal-conversion: use .toPlainDate().'>;
  }
  interface PlainTimeConstructor {
    from(item: ZonedDateTime | PlainDateTime | (string & { readonly fromTemporal: true })): Refused<'unicorn/prefer-temporal-conversion: use .toPlainTime().'>;
  }
}
