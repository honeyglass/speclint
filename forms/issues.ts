export const caseUnparsed = (message: string, code: string) =>
  new Error(`A case does not parse: ${message}\n${code}`);

export const fileUnparsed = (path: string, message: string) =>
  new Error(`${path} does not parse, so no rule ran on it: ${message}`);
