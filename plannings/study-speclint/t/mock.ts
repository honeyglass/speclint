// Everyday test code: a stand-in for fetch and for a document.
const stub: typeof fetch = async () => new Response();
globalThis.fetch = async () => new Response('{}');
function withFetch(run: typeof fetch): Promise<Response> { return run('https://a.example'); }
const viaStub: Promise<Response> = withFetch(stub);
const page: Pick<Document, 'getElementById'> = { getElementById: () => null };
document.getElementById = () => null;
export { stub, viaStub, page };
