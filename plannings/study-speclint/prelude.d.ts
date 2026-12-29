declare const refused: unique symbol;
/** The call was refused; the text says what to write instead. */
type Refused<Message extends string> = { readonly [refused]: Message };
