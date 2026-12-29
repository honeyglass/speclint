declare const promise: Promise<string>;
declare function handleError(error: unknown): Promise<void>;
export {};
const shown: Promise<void> = (async () => { const value: string = await promise; alert(value); })();
const caught: undefined = void (async () => { try { await promise; } catch (error) { await handleError(error); } })();
const handled: undefined = void promise.catch(handleError);
