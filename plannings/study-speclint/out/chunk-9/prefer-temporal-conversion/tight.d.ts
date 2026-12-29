/// <reference lib="esnext.temporal" />
declare namespace Temporal {
  interface InstantConstructor {
    from<Source extends ZonedDateTime>(item: Source): 0 extends 1 & Source ? Instant : Refused<'unicorn/prefer-temporal-conversion: use .toInstant().'>;
    from(item: InstantLike): Instant;
  }
  interface PlainDateConstructor {
    from<Source extends ZonedDateTime | PlainDateTime>(item: Source): 0 extends 1 & Source ? PlainDate : Refused<'unicorn/prefer-temporal-conversion: use .toPlainDate().'>;
    from(item: PlainDateLike, options?: OverflowOptions): PlainDate;
  }
  interface PlainTimeConstructor {
    from<Source extends ZonedDateTime | PlainDateTime>(item: Source): 0 extends 1 & Source ? PlainTime : Refused<'unicorn/prefer-temporal-conversion: use .toPlainTime().'>;
    from(item: PlainTimeLike, options?: OverflowOptions): PlainTime;
  }
}
