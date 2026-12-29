declare const promises: Promise<number>[];
async function a() { const values = (await Promise.allSettled(promises)).map(result => result.value); }
{ const values = Promise.allSettled(promises).then(results => results.map(result => result.value)); }
export {};
