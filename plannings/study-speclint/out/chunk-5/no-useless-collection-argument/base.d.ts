type EmptyRefused = Refused<'unicorn/no-useless-collection-argument: drop the empty value or fallback.'>;
interface SetConstructor {
  new <V extends string | readonly unknown[] | undefined>(values: V & ('' extends V ? (string extends V ? never : unknown) : never)): EmptyRefused;
  new (values: []): EmptyRefused;
}
