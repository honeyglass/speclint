interface Date {
  getTime(): number & { readonly fromGetTime: true };
}
interface DateConstructor {
  new (value: number & { readonly fromGetTime: true }): Refused<'unicorn/consistent-date-clone: pass the date itself, as in new Date(date).'>;
}
