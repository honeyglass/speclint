declare const records: { enabled: boolean; get(key: string): string | undefined }[];
const a: typeof records = records.filter(record => Boolean(record.enabled));
const b: boolean = records?.some(record => !!record.enabled);
const c: boolean = records.every(record => Boolean(record.enabled));
export {};
