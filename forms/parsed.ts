import { Linter, parser } from './eslint.ts';
import { caseUnparsed } from './issues.ts';

export const parsed = (code: string) => {
  const linter = new Linter({ configType: 'flat' });
  const messages = linter.verify(code, { languageOptions: { parser } });
  const fatal = messages.find(message => message.fatal);
  if (fatal !== undefined) throw caseUnparsed(fatal.message, code);
  return linter.getSourceCode();
};
