type Trimmed = string & { readonly trimmedBoth: true };
interface String {
  trim(): Trimmed;
}
