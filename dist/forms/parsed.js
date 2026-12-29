import { Linter, parser } from "./eslint.js";
import { caseUnparsed } from "./issues.js";
export const parsed = (code) => {
    const linter = new Linter({ configType: 'flat' });
    const messages = linter.verify(code, { languageOptions: { parser } });
    const fatal = messages.find(message => message.fatal);
    if (fatal !== undefined)
        throw caseUnparsed(fatal.message, code);
    return linter.getSourceCode();
};
