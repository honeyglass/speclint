declare const current: unique symbol;
type CurrentDate = Date & { readonly [current]: true };
interface DateConstructor {
	new (): CurrentDate;
}
interface Date {
	getTime(this: CurrentDate): Refused<'unicorn/prefer-date-now: use Date.now().'>;
	valueOf(this: CurrentDate): Refused<'unicorn/prefer-date-now: use Date.now().'>;
}
interface NumberConstructor {
	(value: CurrentDate): Refused<'unicorn/prefer-date-now: use Date.now().'>;
}
