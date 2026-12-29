type HtmlRefused = Refused<'unicorn/no-unsafe-dom-html: use element.setHTML() or .textContent.'>;
interface Element {
  insertAdjacentHTML(position: InsertPosition, string: string): HtmlRefused;
  setAttribute(qualifiedName: 'srcdoc', value: string): HtmlRefused;
  setHTMLUnsafe(html: string): HtmlRefused;
}
interface Range { createContextualFragment(string: string): HtmlRefused; }
interface Document { write(...text: string[]): HtmlRefused; writeln(...text: string[]): HtmlRefused; }
