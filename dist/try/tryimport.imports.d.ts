import type { Rule } from '#core';
/**
 * The file a `#…` source leads to by the nearest package.json, resolved as Node does. Only a target
 * that is one string gives a file: conditions and a list depend on who loads the module.
 */
export declare const importedFile: (context: Rule.RuleContext, source: string) => string | undefined;
