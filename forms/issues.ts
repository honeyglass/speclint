import { RefusalError, shown } from '#core';

export const caseUnparsed = (message: string, code: string) =>
  new RefusalError({
    kind: 'fix',
    step: 'parse case',
    reason: 'a case does not parse',
    next: 'correct the code of the case',
    // The text of a cause is cut at its start, so the message comes last.
    cause: `${code}\n${message}`,
  });

export const caseFailed = ({ cause }: { cause: Error }) =>
  new RefusalError({
    kind: 'fix',
    step: 'run case',
    reason: 'the rule does not pass this case',
    next: 'read the cause, then correct the rule or the case',
    cause,
  });

export const fileUnparsed = (path: string, message: string) =>
  new RefusalError({
    kind: 'fix',
    step: 'measure rules',
    reason: `${shown(path)} does not parse, so no rule ran on it`,
    next: 'correct the file, or give the config a parser that reads it',
    cause: message,
  });
