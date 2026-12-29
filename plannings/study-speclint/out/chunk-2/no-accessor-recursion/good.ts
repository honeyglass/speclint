export {};
// #1
{
const foo = {
 baz: 1,
 get bar() { return this.baz; }
};
}
// #2
{
class Foo {
 baz = 1;
 get bar() { return this.baz; }
}
}
// #3
{
const foo = {
 _bar: "",
 set bar(value: string) { this._bar = value; }
};
}
// #4
{
class Foo {
 _bar = "";
 set bar(value: string) { this._bar = value; }
}
}
