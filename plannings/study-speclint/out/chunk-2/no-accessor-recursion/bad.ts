export {};
// #1
{
const foo = {
 get bar() { return this.bar; }
};
}
// #2
{
class Foo {
 get bar() { return this.bar; }
}
}
// #3
{
const foo = {
 set bar(value: string) { this.bar = value; }
};
}
// #4
{
class Foo {
 set bar(value: string) { this.bar = value; }
}
}
